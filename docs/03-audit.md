# Stage 4 — The Audit

> A systematic audit of five critical failure modes in The Pulse's caching architecture.

---

## 1. Race Conditions — Rapid Follow Clicks

### The scenario

User clicks Follow three times in rapid succession (double-click or rage-click).

### What the code does

Each click calls `mutation.mutate()` on the same `useMutation` hook:

```ts
// FollowButton.tsx:58
onClick={() => mutation.mutate()}
```

`useMutation` does NOT deduplicate calls by default. Each `mutate()` call:
1. Runs `onMutate` — cancels in-flight refetches, snapshots cache, optimistically flips `isFollowed`
2. Runs `mutationFn` — calls the server action `followCreator` or `unfollowCreator`
3. Runs `onSettled` — invalidates `["creators"]`

### The actual race

**Click 1:** `onMutate` flips `isFollowed: false → true`. `mutationFn` starts (POST to server).
**Click 2:** `onMutate` flips `isFollowed: true → false`. `mutationFn` starts (second POST).
**Click 3:** `onMutate` flips `isFollowed: false → true`. `mutationFn` starts (third POST).

Now three server calls are in flight. The server has rate limiting (10 req/min), but if all three arrive within the same second, they all pass the rate limiter.

**First server response:** succeeds (insert follow record). `onSettled` invalidates.
**Second server response:** might succeed (insert another follow record...) or fail if unique constraint (`user_id + creator_id`) blocks it.
**Third server response:** same — either duplicates or errors.

### The server-side safety net

```ts
// follow.ts:36-38
if (error.code === "23505") {
  throw new Error("Already following this creator.");
}
```

The unique constraint prevents actual duplicates in the database. But the client-side cache goes through a sequence of optimistic flips and rollbacks that can leave the button in an incorrect state temporarily.

### The actual risk

| Risk | Severity | Why |
|---|---|---|
| Duplicate follow records | **Low** | Unique constraint blocks it |
| Button shows wrong state momentarily | **Medium** | Rapid toggling can desync the optimistic state from the server state until the final invalidation refetches |
| Three concurrent invalidations | **Low** | `invalidateQueries` with `cancelQueries` in subsequent mutations handles this |

### What's missing

One fix would be to use `mutation.mutateAsync()` and `mutation.isPending` to disable the button while a mutation is in flight (the button already has `disabled={mutation.isPending}`), but `isPending` only blocks clicks during a running mutation — it doesn't queue them. Adding `mutationKey` to `useMutation` would also help React Query deduplicate.

---

## 2. Stale Data After Logout

### The scenario

User signs out. A different user signs in on the same browser. The feed shows the first user's followed creators momentarily before correcting.

### What the code does

```ts
// Sidebar.tsx:80-82
async function handleSignOut() {
  await supabase.auth.signOut();
  router.push("/login");
}
```

`signOut()` clears the Supabase auth session, but **the React Query cache is untouched**. The `["creators"]` cache still holds:

- The feed list with follow/like states from the old user
- Individual `["creator", id]` caches from hover prefetches

### The privacy leak

| Time | What the user sees |
|---|---|
| t=0 | User A signs out |
| t=0.1 | Redirected to `/login` |
| t=10 | User B signs in, redirected to `/dashboard` |
| t=10.1 | Dashboard renders — `["creators"]` cache has User A's follow state |
| t=10.2 | `staleTime: 0` triggers background refetch |
| t=11.5 | API route returns data with User B's follow state — UI corrects |

**During the ~1.4 second window (10.1 to 11.5), User B sees User A's followed creators.** The "Following" counts and button states are wrong. This is both a data freshness bug and a mild privacy concern (User B sees which creators User A followed).

### What's missing

The sign-out handler should clear the React Query cache:

```ts
queryClient.clear();  // missing
```

Adding `queryClient.clear()` after `supabase.auth.signOut()` would wipe all cached data. On next sign-in, the app would show skeletons and fetch fresh data — no stale data leak.

### The API route also doesn't fully protect

```ts
// api/creators/route.ts:10
const { data: { user } } = await supabase.auth.getUser();

// ... if user exists, load follows for that user
```

If User B signs in but the cache mutation already set `isFollowed: true` for some creators (from User A's session), the API route will overwrite it with User B's actual follows on the next fetch. But the cache mutation from the sign-out persists until that refetch completes.

---

## 3. Memory Leaks — Unbounded Cache Growth

### The scenario

User scrolls through the feed, hovers over every creator card. Each hover fires a `prefetchQuery` that adds an entry to the cache. Over a long session, the cache accumulates entries with no eviction policy beyond time-based GC.

### What the code does

```ts
// providers.tsx:13
gcTime: 5 * 60_000,  // 5 minutes
```

Every query result stays in memory for 5 minutes after its last observer unmounts. The prefetch detail cache:

```ts
// CreatorCard.tsx:26
queryKey: ["creator", creator.id]
```

Each hovered creator gets a cache entry. With 12 mock creators, that's 12 entries + 1 feed entry = 13 total. At ~2KB per creator, this is ~26KB — negligible.

### But what if...

| Growth factor | Impact |
|---|---|
| 12 mock creators | ~13 entries, ~26KB — fine |
| 1,000 real creators | ~1,001 entries, ~2MB — noticeable |
| 10,000 real creators | ~10,001 entries, ~20MB — problematic on mobile |
| User hovers aggressively | Every unique hover adds an entry; none evicted for 5 minutes |

### What's missing

No explicit cache size limit. React Query doesn't have built-in LRU eviction; it relies entirely on `gcTime` to garbage-collect. For a production app with thousands of creators, you'd want:

```ts
new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 5 * 60_000,
      // React Query v5 doesn't have maxAge or maxEntries natively
      // but you can manage this via manual cleanup
    },
  },
});
```

Or a custom eviction strategy: listen to the `onCacheEntryLoss` callback or periodically prune the cache based on access recency.

### The like-store is also unbounded

```ts
// like-store.ts
const likes = new Map<string, boolean>();
```

Every liked/unliked post ID is stored here permanently. No eviction, no TTL. If a user interacts with thousands of posts, this Map grows without bound. In a serverless environment, this is also a memory leak per instance.

---

## 4. Over-Fetching — Refetch on Every Interaction

### The scenario

User switches between browser tabs frequently, or navigates between dashboard pages that mount/unmount the feed.

### What the code does

```ts
// providers.tsx:12-15
staleTime: 0,
refetchOnWindowFocus: true,
```

**Every** tab focus triggers a background refetch of `["creators"]`. **Every** mount of `CreatorsFeed` triggers a refetch (because `staleTime: 0`).

### The actual cost

| Trigger | Refetch? | User impact |
|---|---|---|
| First visit | Yes | Shows skeleton for ~1s (necessary) |
| Switch tabs and return | Yes | Shows cached data, refetches in background |
| Navigate to sidebar link, come back | Yes | Shows cached data, refetches in background |
| Follow/unfollow mutation | Yes (via `onSettled`) | Refetches after mutation settles |
| Refresh button click | Yes | Explicit user action |
| Window loses and regains focus 10 times | Yes, 10 times | 10 background fetches in minutes |

With the artificial 800–1200ms delay and 12 creators, each refetch is cheap. But with thousands of creators and real API calls, 10 refetches per minute becomes expensive for both the client and the server.

### What could help

```ts
staleTime: 30_000,           // 30 seconds before data is considered stale
refetchOnWindowFocus: false,  // or 'always' | 'stale'
```

With `staleTime: 30_000`, refetches on focus and remount would only fire every 30 seconds instead of every time. The trade-off: users might see 30-second-old data.

### The prefetch is also eager

```ts
// CreatorCard.tsx:62
onMouseEnter={prefetch}
```

Every card fires `prefetch` on hover, even if the user has already hovered and the data is already cached. The `staleTime: 30_000` on the prefetch helps — it won't re-fetch if data was fetched within 30 seconds — but the initial unsolicited fetch fires for every hovered card, even if the user never opens the hover card (they just pass the mouse over).

---

## 5. Network Failure Mid-Mutation

### The scenario

User clicks Follow. The optimistic update flips the button to "Unfollow". Before the server call completes, the network drops entirely (user walks into an elevator, Wi-Fi cuts out). What does the user see?

### Step-by-step

1. **Click** → `onMutate` runs: button flips to "Unfollow", follower count increments by 1. **Feels instant.**
2. **`mutationFn` starts** → `fetch` POST to server action.
3. **Network dies** → `fetch` hangs for ~60s (browser timeout), then rejects with `TypeError: Failed to fetch`.
4. **React Query catches the error** → `onError` fires with the error and `context`.
5. **`onError` restores snapshot** → `setQueryData(["creators"], context.previous)` — button flips back to "Follow", follower count decrements. **Feels like the action was undone.**
6. **`onSettled` fires** → `invalidateQueries(["creators"])` triggers a background refetch.
7. **Background refetch fails** (network is still dead) → React Query retries twice (`retry: 2`).
8. **All 3 attempts fail** → The query goes into error state. The query's `isError` is `true`.
9. **The user sees** → The original data (pre-follow) with the button showing "Follow". No error message, no toast, no visual indication that the follow failed.

### The silent failure

```ts
// CreatorsFeed.tsx:14-22
if (isPending) { return <Skeleton />; }

if (!creators || creators.length === 0) {
  return <p>No creators found.</p>;
}

return <div>{creators.map(creator => <CreatorCard ... />)}</div>;
```

There is no `if (isError)` branch. When the refetch fails, the query has:
- `data`: the last successfully fetched data (still in cache)
- `isError`: true
- `error`: the fetch error

But the component only checks `isPending` and `data`. It renders the cached data silently even when `isError` is true. The user never knows the refetch failed.

### The mutation error is also silent

```ts
// FollowButton.tsx:52-53
onError: (_err, _vars, context) => {
  if (context?.previous) {
    queryClient.setQueryData(["creators"], context.previous);
  }
},
```

The error (`_err`) is ignored beyond restoring the snapshot. No toast, no console warning, no UI indicator. The button rolls back silently.

### The three failure modes

| Failure point | What user sees | Severity |
|---|---|---|
| Mutation fails (network error) | Button rolls back silently — no feedback | **Medium** — user might think it succeeded until they notice the button reverted |
| Mutation fails (rate limited) | Same — silent rollback | **Medium** — user doesn't know to wait before retrying |
| Mutation succeeds, refetch fails | Button stays in optimistic state, eventually the next focus/mount triggers a successful refetch | **Low** — the optimistic state was correct, it just takes longer to reconcile |

### What's missing

User-facing error feedback for mutation failures:

```ts
onError: (err) => {
  // Restore snapshot
  if (context?.previous) {
    queryClient.setQueryData(["creators"], context.previous);
  }
  // Show feedback — toast, inline message, or banner
  showError("Follow failed. Please try again.");
}
```

And an error state in `CreatorsFeed`:

```ts
if (isError) {
  return <p className="text-red-500">Failed to load feed. Pull to refresh.</p>;
}
```

---

## Additional Findings

### 6. In-Memory State Is Lost on Restart

Both the rate limiter and the like store use module-level Maps:

```ts
// rate-limiter.ts:11
const store = new Map<string, RateLimitEntry>();

// like-store.ts:1
const likes = new Map<string, boolean>();
```

These are lost on:
- Next.js hot reload during development
- Server restart in production (deploy, crash recovery)
- Serverless cold starts (each new instance starts with an empty Map)

**Impact:**
- Rate limits reset on every restart — a burst of requests immediately after deployment won't be throttled.
- All likes disappear on restart — users see all posts as unliked.

In a production Next.js app (especially serverless), these should use a persistent store (Redis, database, or at least `process.env` lifecycle awareness).

### 7. No Cache Clearing on Sign-Out

```ts
// Sidebar.tsx:80-82
async function handleSignOut() {
  await supabase.auth.signOut();
  router.push("/login");
}
```

No `queryClient.clear()` or `queryClient.removeQueries()`. The cache retains all data from the previous session. Details in section 2 above.

### 8. Prefetch Cancellation on Rapid Hover

```ts
// CreatorCard.tsx:43-46
const handleCreatorEnter = useCallback(() => {
  prefetch();
  creatorTimeoutRef.current = setTimeout(() => setShowCreatorPopover(true), 300);
}, [prefetch]);
```

The prefetch fires on every `onMouseEnter`, even if the user quickly moves their mouse across multiple cards. There's no debounce or deduplication of prefetch calls. While `staleTime: 30_000` prevents duplicate network requests for the same creator, rapidly hovering 10 different cards fires 10 separate prefetch API calls. On a slow network, these could queue up and compete for bandwidth with the main feed refetch.

---

## Audit Summary

| Issue | Severity | Recommended Fix |
|---|---|---|
| Rapid follow clicks cause optimistic toggle chain | Medium | Disable button during mutation (already partial — `disabled={mutation.isPending}`) or add mutationKey for deduplication |
| Stale data visible after sign-out | Medium | Add `queryClient.clear()` to `handleSignOut` |
| Unbounded cache growth from prefetch | Low | Acceptable for current scale; monitor in production |
| In-memory like store lost on restart | Medium | Migrate to persistent store for production |
| In-memory rate limiter lost on restart | Medium | Migrate to Redis or database-backed rate limiter for production |
| Over-fetching on every focus/mount | Low | Consider increasing `staleTime` from 0 to 30s for production |
| Silent mutation failure (no error UI) | Medium | Add toast or inline error feedback in `onError` |
| Silent refetch failure (no error UI) | Low | Add `if (isError)` fallback in `CreatorsFeed` |
| No prefetch deduplication on rapid hover | Low | Debounce prefetch calls or use `prefetchQuery` with existing staleTime check (already partially handled) |
| No cache cleanup on logout | Medium | Add `queryClient.clear()` in sign-out handler |
