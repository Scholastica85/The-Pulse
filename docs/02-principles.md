# Stage 3 — Principles Spotting

> Four caching principles, defined plainly, with the exact lines where they appear in the code.

---

## Principle 1. Cache Invalidation as a Hard Problem

> **Plain definition:** The hardest thing in computer science is knowing when cached data has gone bad. You either show stale data (user sees old info), or you invalidate too aggressively (user waits for network). The app must decide when to trust the cache and when to throw it away.

### Where the code faces this:

**The app invalidates in four different places, each with a different trigger:**

| Trigger | Code |
|---|---|
| User clicks Refresh button | `RefreshFeedButton.tsx:10` — `queryClient.invalidateQueries({ queryKey: ["creators"] })` |
| User clicks Feed in sidebar | `Sidebar.tsx:107` — same invalidation, paired with navigation |
| Mutation completes (success or failure) | `FollowButton.tsx:51` — `onSettled: () => invalidateQueries(...)` |
| Server action finishes | `follow.ts:43` — `revalidatePath("/dashboard")` |

**Why it's hard here:** The follow mutation optimistically updates the cache immediately (`onMutate`), then the server action also calls `revalidatePath`. There's a tension: the optimistic update shows the user a new state, but the invalidation refetches from the server and replaces that state. If the server returns slightly different data (e.g., a different follower count due to race conditions), the UI flickers. This is "hard" because the app needs the cache to feel instant, but it also needs to eventually match the server truth — and reconciling those two goals is never clean.

---

## Principle 2. Single Source of Truth for Server State

> **Plain definition:** The server is the boss. The cache is just a fast copy of what the server said. The UI should never trust its own local state — it should always derive from the cached server response. If there's a disagreement, the server wins.

### Where the code follows this:

**The `["creators"]` query key is the single source of truth for the entire feed:**

```ts
// CreatorsFeed.tsx:9
const { data: creators, isPending } = useQuery<Creator[]>({
  queryKey: ["creators"],
  queryFn: () => fetch("/api/creators").then((r) => r.json()),
});
```

Both the `FollowButton` and `LikeButton` mutations read from and write to this same cache key. They never store `isFollowed` or `isLiked` in local React state:

```ts
// FollowButton.tsx:28 — reads from the cache
queryClient.setQueryData<Creator[]>(["creators"], (old) =>
  old?.map((c) =>
    c.id === creator.id ? { ...c, isFollowed: !c.isFollowed, ... } : c
  )
);
```

```ts
// LikeButton.tsx:17-19 — also reads from the cache to determine current state
const creators = queryClient.getQueryData<Creator[]>(["creators"]);
const creator = creators?.find((c) => c.id === creatorId);
const isLiked = creator?.recentPost.isLiked ?? false;
```

**Why this matters:** If `FollowButton` used `useState` to track `isFollowed`, the button could show "Unfollow" while the cache still says "Follow". When the card re-renders from a different source (e.g., refetch on focus), the local state would be out of sync. By reading and writing exclusively through `["creators"]`, every component on the page always sees the same data.

**The prefetch detail cache (`["creator", id]`) is a secondary source of truth — more specific but derived from the same server.**

---

## Principle 3. Optimistic UI as a Trust Contract

> **Plain definition:** The app shows the user the result of their action before the server confirms it. This is a contract: the app promises to either make it real (server succeeds) or undo it cleanly (server fails). Breaking this contract (showing success then failing silently) destroys user trust.

### Where the code honors this contract:

**The three-part mutation in `FollowButton.tsx` and `LikeButton.tsx`:**

```ts
// FollowButton.tsx:23-53
onMutate: async () => {
  // PART 1 — Save the rollback safety net
  const previous = queryClient.getQueryData<Creator[]>(["creators"]);
  // PART 2 — Show the optimistic future
  queryClient.setQueryData<Creator[]>(["creators"], (old) =>
    old?.map((c) => c.id === creator.id ? { ...c, isFollowed: !c.isFollowed } : c)
  );
  return { previous };  // hand the snapshot to onError
},

onError: (_err, _vars, context) => {
  // PART 3 — Honour the contract: restore exact previous state
  if (context?.previous) {
    queryClient.setQueryData(["creators"], context.previous);
  }
},

onSettled: () => {
  // PART 4 — Eventually reconcile with the server
  queryClient.invalidateQueries({ queryKey: ["creators"] });
},
```

**The contract in plain English:**
1. The app says "I trust you clicked that button." It immediately flips the UI.
2. Before doing so, it takes a Polaroid of the current state.
3. If the server says "nope" (network error, rate limit, auth failure), the app pulls out the Polaroid and restores exactly what was there before.
4. Whether it succeeds or fails, the app eventually double-checks with the server to make sure everything matches.

**The prefetch on hover (`CreatorCard.tsx:24`) is a reverse trust contract — the app pre-loads data proactively, betting the user will hover long enough. If the user moves on, the prefetched data sits in cache unused (but that's fine — no harm, no foul).**

---

## Principle 4. Stale-While-Revalidate as a Strategy

> **Plain definition:** Show old data immediately, then fetch new data in the background. The user never waits for a loading spinner. They see something (possibly slightly outdated) right away, and a moment later it updates to the latest version. This is the strategy that makes the app feel fast even on slow networks.

### Where the code implements this:

**The default query config makes every feed request stale-while-revalidate:**

```ts
// providers.tsx:11-15
staleTime: 0,           // data is stale the instant it arrives
gcTime: 5 * 60_000,     // but stays in the cache for 5 minutes
refetchOnWindowFocus: true,
```

**`staleTime: 0`** — There is no "fresh" period. Every time a component mounts or the window regains focus, React Query serves the cached data instantly, then fires a background refetch.

**The three scenarios where SWR fires:**

1. **Mount (first visit):** No cache exists → shows skeleton → data arrives → cache is populated.
2. **Remount (navigate away and back):** Cache exists (gcTime keeps it alive) → shows cached data instantly → background refetch fires → ~1 second later the data updates.
3. **Window focus (switch tabs and return):** Cache exists → shows cached data → `refetchOnWindowFocus` triggers refetch → data updates.

**The artificial delay (`api/creators/route.ts:38`) makes the SWR strategy visible:**

```ts
await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));
```

Without caching, every refetch would take 800–1200ms and the user would see a loading spinner every time. With SWR, the user sees data immediately (from cache) and the 1-second delay happens invisibly.

**The Refresh button is the exception:** It explicitly invalidates the cache, forcing an immediate refetch. But even here, SWR works — the old data stays on screen while the new data loads.

---

## How the Four Principles Interact

```
User clicks Follow
  │
  ├─► Principle 3 (Optimistic UI): Button flips immediately
  │
  ├─► Principle 2 (Single Source of Truth): Mutation writes to ["creators"]
  │     └─► Every component on the feed sees the change instantly
  │
  ├─► Server responds (success or failure)
  │     ├─► Success → Principle 4 (SWR): invalidation triggers background refetch
  │     └─► Failure → Principle 3: snapshot restored, contract honoured
  │
  └─► Principle 1 (Cache Invalidation): Eventually the cache matches the server
        └─► But the timing tension between optimistic state and server state remains
```

Each principle reinforces the others. Optimistic UI needs a single source of truth to write to. Stale-while-revalidate needs cache invalidation to know when to refetch. Cache invalidation is hard precisely because it intersects with optimistic updates that have already changed the UI.

---

## Additional Principles

---

## Principle 5. Granular Cache Keys (Separation of Concerns)

> **Plain definition:** Different types of data get different cache keys. Don't lump everything into one bucket — invalidating one thing shouldn't trash everything else.

### Where the code follows this:

**Two distinct query key domains:**

| Cache Key | Data | Used By |
|---|---|---|
| `["creators"]` | Feed list (all creators with posts) | `CreatorsFeed`, `FollowButton`, `LikeButton`, `RefreshFeedButton` |
| `["creator", id]` | Single creator detail | `CreatorCard` (prefetch), `CreatorHoverCard`, `PostHoverCard` |

```ts
// CreatorsFeed.tsx:9 — feed list
queryKey: ["creators"]

// CreatorCard.tsx:26 — individual detail
queryKey: ["creator", creator.id]
```

**Why this matters:** When a user clicks Follow, the mutation only invalidates `["creators"]`. The individual `["creator", id]` caches are untouched — they remain valid and serve hover cards instantly. If both used the same key, liking a post would also re-fetch every individual creator detail, wasting bandwidth.

---

## Principle 6. Cancellation of In-Flight Queries Before Mutation

> **Plain definition:** Before writing optimistic data to the cache, cancel any background refetch that might be in progress. Otherwise, the refetch could complete after the optimistic write and overwrite it with stale data, making the UI flicker or revert.

### Where the code follows this:

```ts
// FollowButton.tsx:24-27
onMutate: async () => {
  // Cancel any in-flight background refetch
  await queryClient.cancelQueries({ queryKey: ["creators"] });
  // Now it's safe to snap and write
  const previous = queryClient.getQueryData<Creator[]>(["creators"]);
  queryClient.setQueryData<Creator[]>(["creators"], (old) => ...);
  return { previous };
},
```

**`LikeButton.tsx:28`** does the same.

**The race condition this prevents:**
1. User focuses the browser tab → `refetchOnWindowFocus` triggers a background fetch.
2. Before the fetch completes, user clicks Follow.
3. `onMutate` runs: it cancels the in-flight fetch, then optimistically flips `isFollowed`.
4. If step 3 didn't cancel, the in-flight fetch from step 1 would eventually complete with the old `isFollowed = false` and overwrite the optimistic `isFollowed = true`. The button would flicker back to "Follow" for a moment until the invalidation re-fetched.

---

## Principle 7. Persistent Cache Across Navigation (GC Time)

> **Plain definition:** Cached data should survive page navigation within the app. The user shouldn't see loading spinners when moving between pages they've already visited.

### Where the code follows this:

```ts
// providers.tsx:13
gcTime: 5 * 60_000,  // 5 minutes
```

`gcTime` (formerly `cacheTime`) controls how long inactive query data stays in memory. Unlike `staleTime` (which controls freshness), `gcTime` controls survival. Even if data is stale, it remains in the cache for 5 minutes after the last component unmounts.

**The scenario this enables:**
1. User is on `/dashboard`. Feed data is in cache under `["creators"]`.
2. User clicks "Profile" in sidebar (not yet implemented — would be a different page). The `["creators"]` query has no active observers, so the 5-minute GC timer starts.
3. User clicks "Feed" again within 5 minutes. React Query finds the cached data (still in memory), returns it instantly, and fires a background refetch.
4. User clicks "Feed" after 5+ minutes. The cache has been garbage collected. React Query shows the loading skeleton and fetches fresh.

---

## Principle 8. Predictive Caching (Prefetching)

> **Plain definition:** Cache data before the user asks for it. Predict user intent based on behavior (hover, scroll position, cursor movement) and pre-load data so it's ready when they act.

### Where the code follows this:

```ts
// CreatorCard.tsx:24-31
const prefetch = useCallback(() => {
  queryClient.prefetchQuery({
    queryKey: ["creator", creator.id],
    queryFn: () => fetch(`/api/creators/${creator.id}`).then((r) => r.json()),
    staleTime: 30_000,   // prefetched data stays fresh for 30s
  });
}, [creator.id, queryClient]);
```

**Triggered by:** `onMouseEnter` on the card (`CreatorCard.tsx:62`).

**Why 30 seconds staleTime for prefetched data but 0 for everything else?** Prefetching costs bandwidth — you don't want to re-fetch on every hover if the user already hovered 5 seconds ago. 30 seconds means a user can hover, read the popover, move away, and hover again within 30 seconds without a second network request.

**The prefetch runs before the popover shows.** The hover card has a 300ms `setTimeout` delay (`CreatorCard.tsx:35`). The prefetch fires immediately on `onMouseEnter`, so by the time the popover appears 300ms later (if the hover sustained), the data is usually already cached. The popover component (`CreatorHoverCard.tsx`) uses the same `["creator", id]` key and renders from cache — zero loading state visible to the user.

---

## Principle 9. Non-Blocking Rendering (No Cache-Then-Block)

> **Plain definition:** The UI never blocks rendering while waiting for fresh data. When a refetch is triggered, the old data continues to render. Fresh data replaces it seamlessly when ready.

### Where the code follows this:

```ts
// CreatorsFeed.tsx:14-22
if (isPending) {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}
    </div>
  );
}
```

**`isPending` is `true` only when there is no cached data at all.** Once data exists in the cache, `isPending` is `false` for every subsequent render, including during background refetches. React Query exposes `isFetching` (which is `true` during background refetches) separate from `isPending` (which is `true` only on initial load).

| State | `isPending` | `isFetching` | What the user sees |
|---|---|---|---|
| First visit, no cache | `true` | `true` | Skeleton placeholders |
| After data arrives | `false` | `false` | Real creator cards |
| Background refetch | `false` | `true` | Old cards still visible |
| Refetch completes | `false` | `false` | Cards update in place |

The app specifically uses `isPending` (not `isFetching` or `isLoading`) to decide whether to show skeletons. This is the difference between "we have never loaded data" and "we have data but it might be stale." The UI never blanks out to show a loading spinner once data has been loaded.

---

## Principle 10. Retry with Graceful Degradation

> **Plain definition:** When a fetch fails, don't give up immediately. Retry a couple of times, because networks are flaky. But don't retry forever — eventually surface the error so the user isn't staring at a perpetual loading state.

### Where the code follows this:

```ts
// providers.tsx:15
retry: 2,
```

React Query will retry failed queries twice (for a total of 3 attempts) before marking the query as failed and surfacing an error.

**Combined with SWR and optimistic updates, the failure experience is:**
1. The user sees cached data immediately (SWR — Principle 4).
2. The background refetch fails → React Query retries twice → all three attempts fail.
3. The user continues seeing the cached data. No error toast. No broken UI.
4. Next time the user focuses the tab or clicks Refresh, the cycle repeats.

The cache acts as a safety net against transient network issues. The app degrades gracefully: it shows possibly-stale data rather than breaking.

---

## Principle 11. Server-Authoritative Reconciliation

> **Plain definition:** The server has the final say. Optimistic updates are temporary allowances, not permanent state. Every optimistic path must eventually reconcile with the server's version of truth.

### Where the code follows this:

```ts
// FollowButton.tsx:51-53 — always runs, success or failure
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: ["creators"] });
},
```

```ts
// follow.ts:43 — also from the server side
revalidatePath("/dashboard");
```

**Three layers of reconciliation:**

| Layer | What | When |
|---|---|---|
| Client (immediate) | `invalidateQueries` in `onSettled` | After mutation settles |
| Server (immediate) | `revalidatePath` in server action | After DB write |
| Client (passive) | `refetchOnWindowFocus` + `staleTime: 0` | Every focus event |

Even if both `invalidateQueries` and `revalidatePath` are somehow bypassed (e.g., the mutation succeeds but the invalidation callback has a bug), the next window focus event will automatically correct the UI. The server is the ultimate authority, and the app is designed to drift back toward the server's truth over time.

---

## Principle 12. Mutation Idempotency

> **Plain definition:** Running the same mutation twice should produce the same result as running it once. The system should be resilient to accidental double-clicks, retries, and race conditions.

### Where the code follows this:

```ts
// follow.ts:36-38
if (error) {
  if (error.code === "23505") {   // PostgreSQL unique violation
    throw new Error("Already following this creator.");
  }
  throw new Error("Failed to follow creator.");
}
```

The `follows` table has a unique constraint on `(user_id, creator_id)`. If the user double-clicks Follow and two `insert` calls reach Supabase, the second insert hits the `23505` unique violation error. The server action throws an error, `onError` fires, and the optimistic update is rolled back.

This is the difference between:

| Approach | Double-click result |
|---|---|
| Non-idempotent (no constraint) | Two follow records created → follower count doubles |
| Idempotent (unique constraint) | Second insert fails → UI rolls back → no duplicate |

The `invalidateQueries` in `onSettled` also ensures that even if the idempotency check is bypassed (e.g., a race condition where both inserts arrive before the first one commits), the server data eventually overwrites any incorrect optimistic state.

---

## Principle 13. Rate-Limited Mutations

> **Plain definition:** Server actions that modify data should protect themselves against rapid, abusive, or accidental repeated calls. Rate limiting on the server prevents cache churn and data inconsistencies caused by a flood of mutations.

### Where the code follows this:

```ts
// follow.ts:8, 19-23
const FOLLOW_LIMIT = { maxRequests: 10, windowMs: 60_000 };

const { allowed, retryAfter } = rateLimiter(ip, FOLLOW_LIMIT);
if (!allowed) {
  throw new Error(`Rate limited. Try again in ${retryAfter}s.`);
}
```

Both `followCreator` and `unfollowCreator` share a rate limit of 10 requests per minute per IP. If a user clicks Follow 11 times in a minute, the 11th request throws an error. On the client, `onError` fires and the optimistic update rolls back.

**Why this matters for caching:** Without rate limiting, rapid follow/unfollow clicks would trigger 10+ optimistic updates and 10+ `invalidateQueries` calls in seconds. Each invalidation fires a background refetch. Ten refetches in quick succession would thrash the cache, the network, and the Supabase database. Rate limiting caps this to a sane maximum.

---

## Summary of All 13 Principles

| # | Principle | Key Code Location |
|---|---|---|
| 1 | Cache Invalidation as a Hard Problem | `RefreshFeedButton.tsx:10`, `FollowButton.tsx:51`, `follow.ts:43` |
| 2 | Single Source of Truth for Server State | `CreatorsFeed.tsx:9`, `FollowButton.tsx:28` |
| 3 | Optimistic UI as a Trust Contract | `FollowButton.tsx:23-53`, `LikeButton.tsx:27-61` |
| 4 | Stale-While-Revalidate as a Strategy | `providers.tsx:12` (`staleTime: 0`) |
| 5 | Granular Cache Keys | `["creators"]` vs `["creator", id]` |
| 6 | Cancellation of In-Flight Queries | `FollowButton.tsx:25` (`cancelQueries`) |
| 7 | Persistent Cache Across Navigation | `providers.tsx:13` (`gcTime: 5 * 60_000`) |
| 8 | Predictive Caching (Prefetching) | `CreatorCard.tsx:24-31` |
| 9 | Non-Blocking Rendering | `CreatorsFeed.tsx:14` (uses `isPending`, not `isLoading`) |
| 10 | Retry with Graceful Degradation | `providers.tsx:15` (`retry: 2`) |
| 11 | Server-Authoritative Reconciliation | `FollowButton.tsx:51` (`onSettled` + `invalidateQueries`) |
| 12 | Mutation Idempotency | `follow.ts:37` (`error.code === "23505"`) |
| 13 | Rate-Limited Mutations | `follow.ts:8` (10 req/min per IP) |
