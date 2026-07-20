# Stage 5 — Cross-Model Verification

> Full senior-level audit of race conditions and rollback edge cases across the mutation and cache architecture.

---

## PART A: RACE CONDITIONS

---

### Race Condition 1. Background Refetch Overwriting Optimistic State

**Severity: Medium** — causes visible UI flicker

**The problem:**

`cancelQueries` in `onMutate` only cancels the fetch that is in-flight at the moment `onMutate` runs. It does not prevent NEW fetches triggered after the cancellation. With `staleTime: 0` and `refetchOnWindowFocus: true`, new fetches are triggered constantly.

**Timeline:**

```
t=0.0s  Feed loads, cache has Creator A: isFollowed = false
t=1.0s  User switches tabs → refetchOnWindowFocus triggers fetch F1
t=1.2s  User switches back to The Pulse → refetchOnWindowFocus triggers fetch F2
t=1.3s  User clicks Follow on Creator A
        ── onMutate ──
        cancelQueries cancels F1 (in-flight)
        cancelQueries does NOT cancel F2 (not yet started)
        snapshot saved as S
        cache flipped: Creator A: isFollowed = true
        ── mutationFn starts ──
        POST to followCreator (server takes ~300ms)
t=1.5s  F2 completes → cache updated with server data
        Server data still says isFollowed = false (server action hasn't completed yet)
        Cache is now: Creator A: isFollowed = false ← OPTIMISTIC STATE LOST
        Button flips back to "Follow" visually
t=1.6s  Server action completes (Creator A is now followed in DB)
t=1.8s  onSettled fires → invalidateQueries → F3 starts
t=2.8s  F3 completes → cache now has isFollowed = true
        Button flips to "Unfollow"
```

**What the user sees:** Follow → Unfollow (optimistic) → **Follow** (F2 overwrites) → Unfollow (F3 confirms)

That middle "Follow" is a flicker. The button appears to undo itself, then redo itself.

**Root cause:** `staleTime: 0` means every component mount and every window focus triggers a refetch. The refetch can complete after the optimistic write but before the server confirms, overwriting the optimistic state with stale server data.

**Mitigation options:**
1. Increase `staleTime` to 30s — reduces refetch frequency
2. Check `mutation.isPending` in a `refetchInterval` or use `isStale` on the query before allowing refetch
3. Use React Query's `meta` field to mark a query as "optimistically mutated" and skip refetch while that flag is set

---

### Race Condition 2. LikeButton mutationFn Reads Optimistic Cache Value (Critical Bug)

**Severity: High** — causes incorrect server action to be called every time

**The problem:**

The LikeButton's `mutationFn` reads `isLiked` from the React Query cache using `getQueryData`. But `onMutate` runs BEFORE `mutationFn` (React Query awaits the `onMutate` promise before calling `mutationFn`). By the time `mutationFn` runs, the cache already has the optimistic value — the OPPOSITE of the original server state.

```ts
// LikeButton.tsx:16-24
mutationFn: async () => {
  const creators = queryClient.getQueryData<Creator[]>(["creators"]); // ← reads AFTER onMutate
  const creator = creators?.find((c) => c.id === creatorId);
  const isLiked = creator?.recentPost.isLiked ?? false; // ← optimistic value
  if (isLiked) {
    await unlikePost(postId);  // ← WRONG: should call likePost
  } else {
    await likePost(postId);    // ← WRONG: should call unlikePost
  }
},
```

**Execution trace for a "Like" click (user wants to like, currently not liked):**

```
1. User clicks Like (isLiked = false in server state, false in cache)
2. onMutate runs:
   - cancelQueries
   - snapshot saved (isLiked = false)
   - setQueryData flips isLiked to TRUE in cache
3. mutationFn runs:
   - getQueryData reads isLiked = TRUE (from cache, post-flip)
   - Calls unlikePost(postId) ← WRONG SERVER ACTION
   - Server sets likes.set(postId, false) in like-store
4. onSettled fires:
   - invalidateQueries → refetch
5. API route reads like-store: postId → false
   - Returns isLiked = false
6. Cache updated: isLiked = false ← server state restored
```

**Net result:** The like never persists. The user sees a brief flash of the heart filled in, then it reverts to unfilled on the next refetch.

**The user can never successfully like a post.** Every click triggers `unlikePost` instead of `likePost`. The optimistic state flickers and reverts.

**Contrast with FollowButton (which does NOT have this bug):**

```ts
// FollowButton.tsx:15-20
mutationFn: async () => {
  if (creator.isFollowed) {  // ← reads from props, NOT from cache
    await unfollowCreator(creator.id);
  } else {
    await followCreator(creator.id);
  }
},
```

`creator.isFollowed` is a prop passed to the component at render time, before the mutation starts. `onMutate` flips the cache, but the prop value is stale (the original value). So `FollowButton` reads the correct original value and calls the right server action.

**Fix:**

```ts
// Pass the current isLiked value as a variable to mutate()
mutation.mutate(creator.recentPost.isLiked);

// mutationFn receives it as a parameter BEFORE onMutate runs
mutationFn: async (isLiked: boolean) => {
  if (isLiked) {
    await unlikePost(postId);
  } else {
    await likePost(postId);
  }
},
```

Variables passed to `mutate()` are available in `mutationFn` BEFORE `onMutate` runs. This ensures the server action matches the user's intent.

---

### Race Condition 3. Concurrent Follow + Like Mutations on the Same Creator

**Severity: Low** — unlikely in practice, but architecturally concerning

**Scenario:** User clicks Like and Follow on the same creator card simultaneously (two fingers, two buttons).

**Timeline:**

```
t=0.0s  Cache: { A: isFollowed=false, isLiked=false }
t=0.1s  Mutation F (Follow) onMutate:
        - cancelQueries
        - snapshot S_F = { A: isFollowed=false, isLiked=false }
        - Cache: { A: isFollowed=true, isLiked=false }
t=0.1s  Mutation L (Like) onMutate: (runs immediately after F's onMutate)
        - cancelQueries
        - snapshot S_L = { A: isFollowed=true, isLiked=false } ← includes F's optimistic change!
        - Cache: { A: isFollowed=true, isLiked=true }

t=0.3s  Mutation F fails (rate limited)
        - onError: restores S_F = { A: isFollowed=false, isLiked=false }
        - L's optimistic change (isLiked=true) is LOST

t=0.5s  Mutation L succeeds
        - onSettled: invalidateQueries → refetch
        - Refetch: { A: isFollowed=false, isLiked=true }
        - UI corrects
```

**What the user sees:**
- Follow button: Follow → Unfollow (optimistic) → Follow (rollback) → Follow (refetch)
- Like button: Not liked → Liked (optimistic) → Not liked (rollback by F) → Liked (refetch)

The Like button flickers: Not liked → Liked → Not liked → Liked. The rollback from F destroys L's optimistic state.

**Root cause:** S_L captures F's optimistic change. When F rolls back to S_F, it also undoes L's change.

**Fix options:**
1. Serialize mutations (disable one button while the other is pending)
2. Use granular cache keys: `["creator", id, "follow"]` and `["creator", id, "like"]` instead of storing everything in `["creators"]`
3. Use partial cache updates that only affect the specific field being mutated

---

### Race Condition 4. Concurrent Follow Mutations on Different Creators

**Severity: Medium** — visible flicker on rollback

**Scenario:** User rapidly clicks Follow on Creator A, then Follow on Creator B.

**Timeline:**

```
t=0.0s  Cache: { A: not followed, B: not followed }
t=0.1s  Mutation A onMutate:
        - snapshot S_A = { A: not followed, B: not followed }
        - Cache: { A: followed, B: not followed }
t=0.2s  Mutation B onMutate:
        - snapshot S_B = { A: followed, B: not followed } ← includes A's optimistic change
        - Cache: { A: followed, B: followed }

t=0.4s  Mutation A fails (rate limited)
        - onError A: restores S_A = { A: not followed, B: not followed }
        - B's optimistic change is LOST ← visible flicker on B

t=0.6s  Mutation B succeeds
        - onSettled B: invalidateQueries → refetch
        - Refetch: { A: not followed, B: followed }
        - UI corrects
```

**What the user sees:**
- Creator B's button: Follow → Unfollow (optimistic) → **Follow** (A's rollback) → Unfollow (B's refetch)

Creator B's button flickers twice.

**If both fail:**

```
t=0.4s  Mutation A fails → restores S_A = { A: not followed, B: not followed }
t=0.5s  Mutation B fails → restores S_B = { A: followed, B: not followed }
        ← This restores A's optimistic change! A shows "Unfollow" even though A failed!
```

**Final state:** A = followed (wrong), B = not followed (correct). The rollback order determines which optimistic state survives.

---

### Race Condition 5. Prefetch + Mutation Interaction (Safe)

**Severity: None** — different query keys

The prefetch writes to `["creator", id]`. The mutation writes to `["creators"]`. These are independent cache entries. A prefetch completing after a mutation starts does not overwrite the mutation's optimistic state.

However, the prefetch's `staleTime: 30_000` means the detail data might be stale if the user hovers a card that was just followed. The detail data wouldn't reflect the new follow state. This is acceptable — hover cards are informational, not interactive.

---

## PART B: ROLLBACK EDGE CASES

---

### Rollback Edge Case 1. Rollback of Concurrent Mutations (Snapshot Poisoning)

**Severity: Medium** — order-dependent final state

**The problem:** When two mutations run concurrently, Mutation B's `onMutate` captures a snapshot that already includes Mutation A's optimistic change. If A fails and rolls back, it also undoes B's change. If B then also fails, it tries to restore its snapshot (which includes A's change), potentially restoring an optimistic state that was already rolled back.

**Four possible orderings:**

| A result | B result | Final state | Correct? |
|---|---|---|---|
| Success | Success | Both followed | ✅ |
| Success | Fail | A followed, B not followed | ✅ |
| Fail | Success | A not followed, B followed | ✅ |
| Fail | Fail | Depends on rollback order | ⚠️ |

**The "Fail + Fail" case in detail:**

```
If A rolls back first, then B rolls back:
  A rollback: cache = S_A = { A: not followed, B: not followed }
  B rollback: cache = S_B = { A: followed, B: not followed }
  Final: A = followed (WRONG), B = not followed (correct)

If B rolls back first, then A rolls back:
  B rollback: cache = S_B = { A: followed, B: not followed }
  A rollback: cache = S_A = { A: not followed, B: not followed }
  Final: A = not followed (correct), B = not followed (correct)
```

The outcome is non-deterministic — it depends on which network request fails first.

**Mitigation:** Use granular cache keys per field, or use `queryClient.setQueryData` with a function that only modifies the specific field (which the current code already does, but the snapshot restore replaces the entire cache).

---

### Rollback Edge Case 2. Rollback After Cache Invalidation Has Updated the Cache

**Severity: Low** — brief flash, self-correcting

**Scenario:** `onSettled` fires and triggers `invalidateQueries`. The refetch completes and updates the cache. Then a concurrent mutation's `onError` fires and tries to restore a stale snapshot.

**Timeline:**

```
t=0.0s  Mutation A: onMutate → snapshot S_A, optimistic write
t=0.3s  Mutation A: onSettled → invalidateQueries → refetch F1 starts
t=0.5s  Mutation A: server succeeds
t=1.3s  F1 completes → cache updated with server data (includes A's follow)
t=1.5s  Mutation B (concurrent): onMutate → snapshot S_B (includes A's follow + B's optimistic)
t=1.8s  Mutation B: server fails
t=1.8s  Mutation B: onError → restores S_B
        S_B has A's follow, but also has B's optimistic change which just failed
        Cache now shows B as followed (wrong)
t=2.0s  Mutation B: onSettled → invalidateQueries → refetch F2 starts
t=3.0s  F2 completes → cache corrected to server data
```

**What the user sees:** B's button shows "Unfollow" (from S_B restore) for ~1 second, then corrects to "Follow" (from F2 refetch).

This is self-correcting but causes a brief visual inconsistency. The `onSettled` invalidation always ensures the cache eventually matches the server.

---

### Rollback Edge Case 3. Rollback When Cache Has Been Garbage Collected

**Severity: None** — safe by design

If the user navigates away for 6+ minutes, the `["creators"]` cache is garbage collected. When they return, `isPending` is true and only skeletons are shown. No Follow/Like buttons are rendered, so no mutations can be triggered during this state.

However, there is a subtle edge case: if the feed loads, the user clicks Follow, then the component unmounts (e.g., a navigation event), then the mutation completes — `onError` would try to restore the snapshot, but the cache might have been cleared or updated by a new fetch. The `setQueryData` call would still work (it sets the cache key regardless of whether the component is mounted), but the restored state might be overwritten by a concurrent fetch.

**This is safe in practice** — the restored snapshot is temporary, and the `onSettled` invalidation will correct it.

---

### Rollback Edge Case 4. Rollback With Undefined Snapshot

**Severity: None** — safe by design

If the cache is empty when `onMutate` runs, `getQueryData` returns `undefined`:

```ts
const previous = queryClient.getQueryData<Creator[]>(["creators"]); // undefined
```

If the mutation fails, `onError` checks:

```ts
if (context?.previous) {
  queryClient.setQueryData(["creators"], context.previous);
}
```

Since `previous` is `undefined`, the restore is skipped. The cache remains in whatever state it was in before the optimistic write (which was also `undefined` or empty).

**In practice:** Follow/Like buttons are only rendered inside `CreatorCard`, which only renders when the feed has loaded (`isPending` is false). So the cache is always populated when a mutation is triggered.

---

### Rollback Edge Case 5. Rollback on Unmount

**Severity: Low** — edge case, self-correcting

**Scenario:** User clicks Follow, component unmounts (e.g., navigation or hot reload), mutation completes in the background.

**What happens:**
1. `onMutate` runs, writes optimistic state to cache
2. Component unmounts (no UI showing the button anymore)
3. `mutationFn` completes (success or failure)
4. `onError` or `onSettled` fires, updates the cache

The cache update happens regardless of whether the component is mounted. React Query's `setQueryData` and `invalidateQueries` operate on the global cache, not on component state. So the rollback/invalidation works correctly even after unmount.

**However:** If the user navigates to a different page and comes back, the feed re-mounts and re-fetches. The cache might have been updated by the background mutation, or it might have been garbage collected. Either way, the UI will show the correct state after the re-fetch.

---

### Rollback Edge Case 6. Rollback Does Not Trigger Re-Render for Other Subscribers

**Severity: Low** — potential stale UI

When `onError` calls `setQueryData`, it updates the global cache. All components subscribed to `["creators"]` should re-render. But if the component has been unmounted or the subscription has been dropped, it won't re-render.

**In practice:** All CreatorCard components are mounted simultaneously in the feed. When one mutation rolls back, all cards re-render because they all share the `["creators"]` query. This is correct.

**But:** If a CreatorCard is not mounted (e.g., it's below the fold in a virtualized list), it won't re-render until it's scrolled into view. At that point, it reads from the cache and shows the correct (rolled-back) state.

---

## PART C: THE LikeButton BUG — FULL ANALYSIS

This is the most critical finding. Let me trace through every possible scenario.

**Scenario 1: User likes a post for the first time**

| Step | Cache isLiked | Server action called | Like-store state |
|---|---|---|---|
| Initial | false | — | (empty) |
| onMutate | true | — | (empty) |
| mutationFn | true | `unlikePost` ❌ | false |
| onSettled refetch | false | — | false |
| **Result** | false | **Wrong action** | **Like never persists** |

**Scenario 2: User unlikes a post they previously liked**

| Step | Cache isLiked | Server action called | Like-store state |
|---|---|---|---|
| Initial | true | — | true |
| onMutate | false | — | true |
| mutationFn | false | `likePost` ❌ | true (already was) |
| onSettled refetch | true | — | true |
| **Result** | true | **Wrong action** | **Unlike never persists** |

**Scenario 3: Rapid like → unlike**

| Step | Cache isLiked | Server action called | Like-store state |
|---|---|---|---|
| Initial | false | — | (empty) |
| Like onMutate | true | — | (empty) |
| Like mutationFn | true | `unlikePost` | false |
| Unlike onMutate | false | — | false |
| Unlike mutationFn | false | `likePost` | true |
| onSettled refetch | true | — | true |
| **Result** | true | Both wrong | **Correct by accident** (double negative) |

**The fundamental issue:** `mutationFn` reads from the cache, which has already been modified by `onMutate`. The mutationFn should read from the original state (before onMutate), not the optimistic state.

**Why FollowButton doesn't have this bug:**

```ts
// FollowButton reads from PROPS (original value)
mutationFn: async () => {
  if (creator.isFollowed) { ... }
```

`creator.isFollowed` is a React prop — it was the value at the time the component rendered, BEFORE `onMutate` ran. `onMutate` modifies the cache, but the prop is stale (it won't update until the component re-renders, which happens after the mutation completes).

```ts
// LikeButton reads from CACHE (optimistic value)
mutationFn: async () => {
  const creators = queryClient.getQueryData<Creator[]>(["creators"]);
  const creator = creators?.find((c) => c.id === creatorId);
  const isLiked = creator?.recentPost.isLiked ?? false;
```

`getQueryData` reads the current cache state, which has already been flipped by `onMutate`.

---

## PART D: RECOMMENDED FIXES (Priority Order)

| # | Issue | Fix | Effort |
|---|---|---|---|
| 1 | **LikeButton reads optimistic cache** | Pass original `isLiked` as variable to `mutation.mutate()` | 5 min |
| 2 | **Background refetch overwrites optimistic state** | Add a `refetchOnWindowFocus` check that skips refetch while `mutation.isPending` is true | 15 min |
| 3 | **Snapshot poisoning from concurrent mutations** | Use partial cache updates or granular cache keys for follow/like state | 30 min |
| 4 | **No error UI on mutation failure** | Add toast or inline message in `onError` | 10 min |
| 5 | **No error UI on refetch failure** | Add `isError` fallback in `CreatorsFeed` | 5 min |
| 6 | **No cache clear on sign-out** | Add `queryClient.clear()` to `handleSignOut` | 2 min |

---

## PART E: TEST MATRIX

| Action | Expected Behavior | Actual Behavior | Bug? |
|---|---|---|---|
| Click Follow (single) | Button flips to "Unfollow", server confirms | Correct | ✅ |
| Click Follow twice rapidly | Button flips once, second click disabled by `isPending` | Correct | ✅ |
| Click Follow + window focus during mutation | Button stays "Unfollow" until refetch confirms | **Flickers to "Follow" then back** | ⚠️ |
| Click Follow (network down) | Button reverts to "Follow" after timeout | Correct (silent rollback) | ✅ |
| Click Like (single) | Button shows filled heart, server confirms | **Heart flashes then reverts** | ❌ |
| Click Like (network down) | Button reverts after timeout | Correct (silent rollback) | ✅ |
| Click Follow A + Follow B (A fails) | A reverts, B stays, refetch confirms | B flickers during A's rollback | ⚠️ |
| Sign out → sign in as different user | Feed shows new user's follows | **Briefly shows old user's follows** | ⚠️ |
| Navigate away 6+ min → return | Feed shows fresh data | Correct (cache GC'd, fresh fetch) | ✅ |
| Hover card → click Follow → hover again | Hover card shows updated follow state | Correct (staleTime: 30s on detail) | ✅ |

## Architectural Verdict & Action Plan by Scholastica

Following a comprehensive audit evaluating race conditions, memory bounds, and mutation rollback safety, The Pulse architecture demonstrates high structural resilience. Out of the evaluated failure modes, one critical bug and three user-experience enhancements were identified for immediate remediation. Low-risk edge cases (such as in-memory store resets and rapid concurrent snapshot overrides) have been documented as intentional architectural trade-offs appropriate for the application's current scale.

## Implementation to Update

### Fix LikeButton Optimistic State Conflict

**Reason:** In the current setup, `mutationFn` reads the React Query cache after `onMutate` has already run. This means it reads the freshly updated optimistic state and fires the wrong server action (calling `unlikePost` when the user intended to like, and vice versa), making likes impossible. Refactoring `mutationFn` to accept the initial `isLiked` state directly from component props resolves this conflict cleanly.

### Flush Cache on User Sign-Out

**Reason:** While signing out clears session tokens and auth cookies, TanStack Query's in-memory cache retains sensitive query keys like ["creators"]. If a new user signs in on the same browser session, they temporarily see the previous user's cached data. Executing `queryClient.clear()` inside the sign-out handler eliminates this security and privacy gap.

### Prevent Refetch Overwrites During In-Flight Mutations

**Reason:** When a user switches tabs or refocuses the window while an optimistic mutation is in flight, `refetchOnWindowFocus` fetches server data before the mutation completes. The stale server data overwrites the client's optimistic update, causing visual flickering. Setting a short `staleTime` (5 to 10 seconds) or checking `mutation.isPending` before revalidating prevents this race condition.

### Add Visual Feedback for Errors and Rollbacks

**Reason:** When a network error causes an optimistic update to roll back, the UI silently reverts without informing the user. Adding toast notifications inside `useMutation.onError` and providing explicit error fallbacks in `CreatorsFeed` ensures users understand when an action fails.

## Implementation Not to Update (Documented Trade-Offs)
### Unbounded In-Memory Cache Growth

**Reason:** The application operates on a small, controlled set of creator feeds. TanStack Query automatically garbage-collects unused queries after 5 minutes (gcTime), which provides sufficient memory management without requiring custom LRU caching logic.

### In-Memory Store Loss on Server Cold-Starts

**Reason:** The mock backend relies on an in-memory Map that resets whenever the server restarts or cold-starts on edge platforms. While a production app would use persistent storage like Supabase or Redis, in-memory state is sufficient for this phase.

### Concurrent Snapshot Overrides

Reason: Snapshot poisoning requires a user to trigger multiple simultaneous mutations across different components during active network failure. Given how rare this edge case is, relying on onSettled query invalidation for eventual consistency is preferred over complex mutex locks.