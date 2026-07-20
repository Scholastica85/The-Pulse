# Stage 2 — The ELI7 Read-Through

> A line-by-line explanation of how caching works in The Pulse, written so a seven-year-old (or a senior dev on Monday morning) can understand it.

---

## 1. The Setup (providers.tsx)

```tsx
const [queryClient] = useState(() => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      gcTime: 5 * 60_000,       // 5 minutes
      refetchOnWindowFocus: true,
      retry: 2,
    },
  },
}));
```

- **`staleTime: 0`** — The moment data arrives in the cache, it is considered stale. Every time a component mounts or the window regains focus, React Query will immediately show the cached data (fast!) and then fire a background refetch to get fresh data. There is no "fresh" grace period.
- **`gcTime: 5 * 60_000`** (formerly `cacheTime`) — When a query has no active observers (no component is subscribed to it), the cached data survives for 5 minutes before garbage collection. Navigate away to another tab and come back within 5 minutes? The old data is still there and renders instantly while the refetch runs.
- **`refetchOnWindowFocus: true`** — Switch to Slack, then switch back to The Pulse. React Query detects the focus event and re-runs every active query. You see the cached data first, then fresh data replaces it a second later.
- **`retry: 2`** — If a fetch fails (network glitch, server 500), React Query retries twice before surfacing an error.

---

## 2. The Feed Query (CreatorsFeed.tsx)

```tsx
const { data: creators, isPending } = useQuery<Creator[]>({
  queryKey: ["creators"],
  queryFn: () => fetch("/api/creators").then((r) => r.json()),
});
```

**Query key `["creators"]`** — This is the unique identifier for the feed list. Any mutation that needs to update or invalidate the feed references this exact key.

**How it renders:**
1. **First visit** — `isPending` is true. The component renders `<Skeleton />` placeholders (six grey rounded rectangles). The fetch fires.
2. **~1 second later** — API responds. React Query caches the result under `["creators"]`. The component re-renders with real `CreatorCard` components. `isPending` is now false.
3. **User clicks a sidebar link, then clicks Feed again** — Because `staleTime: 0`, the cached data shows instantly (no loading skeleton on second visit). But a background refetch fires. After ~1 second, the cards update with fresh data (shuffled order, new follower/view counts).
4. **User switches to another browser tab, then comes back** — `refetchOnWindowFocus` triggers a background refetch. Same pattern: old data shows, new data replaces it later.

---

## 3. The API Route — 1-Second Delay (api/creators/route.ts)

```ts
await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));
```

This line makes every request take between 800ms and 1200ms. It simulates a slow network (Lagos network having a bad day). Without caching, every page load or focus event would feel sluggish. With stale-while-revalidate, the user sees data instantly and the delay happens invisibly in the background.

---

## 4. Prefetching on Hover (CreatorCard.tsx)

```tsx
const prefetch = useCallback(() => {
  queryClient.prefetchQuery({
    queryKey: ["creator", creator.id],     // unique per creator
    queryFn: () => fetch(`/api/creators/${creator.id}`).then((r) => r.json()),
    staleTime: 30_000,                     // 30 seconds fresh
  });
}, [creator.id, queryClient]);
```

- **`queryKey: ["creator", creator.id]`** — Each creator has a unique detail query key. This keeps individual detail caches separate from the feed list cache.
- **`prefetchQuery`** — Tells React Query to fetch this data preemptively and put it in the cache. The user didn't ask for it yet, but we predict they will (by hovering the name or post).
- **`staleTime: 30_000`** — Unlike the feed (which is stale immediately), the detail data stays "fresh" for 30 seconds. If the user hovers the same card again within 30 seconds, no network request fires.
- **300ms hover delay** — `setTimeout(() => setShowCreatorPopover(true), 300)` in `handleCreatorEnter`. The prefetch fires immediately on `onMouseEnter`, but the popover only appears after 300ms of sustained hover. If the user quickly moves their mouse across the screen, the prefetch is cancelled (because the component never mounts the hover card), but the data is still cached silently.

**Detail query consuming the prefetched data (CreatorHoverCard.tsx):**

```tsx
const { data: creator } = useQuery<Creator>({
  queryKey: ["creator", creatorId],
  queryFn: () => fetch(`/api/creators/${creatorId}`).then((r) => r.json()),
});
```

Same query key as the prefetch, so React Query finds the already-cached data and renders instantly.

---

## 5. The Follow Mutation — Optimistic Update (FollowButton.tsx)

```tsx
const mutation = useMutation({
  mutationFn: async () => {
    if (creator.isFollowed) {
      await unfollowCreator(creator.id);
    } else {
      await followCreator(creator.id);
    }
  },

  onMutate: async () => {
    await queryClient.cancelQueries({ queryKey: ["creators"] });
    const previous = queryClient.getQueryData<Creator[]>(["creators"]);
    queryClient.setQueryData<Creator[]>(["creators"], (old) =>
      old?.map((c) =>
        c.id === creator.id
          ? { ...c, isFollowed: !c.isFollowed, follower_count: ... }
          : c
      )
    );
    return { previous };
  },

  onError: (_err, _vars, context) => {
    if (context?.previous) {
      queryClient.setQueryData(["creators"], context.previous);
    }
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["creators"] });
  },
});
```

**Step by step when the user clicks Follow:**

1. **`onMutate` runs first** (before the server call):
   - `cancelQueries(["creators"])` — Cancels any in-flight background refetch so it doesn't overwrite our optimistic update.
   - `getQueryData(["creators"])` — Snapshots the current cache into `previous`. This is the rollback safety net.
   - `setQueryData(["creators"], ...)` — Directly mutates the cache. Flips `isFollowed` from `false` to `true` and increments `follower_count` by 1. The button instantly changes from "Follow" to "Unfollow" without waiting for the server. The UI feels instant.

2. **`mutationFn` runs** — Calls the server action `followCreator(creatorId)`, which inserts a row in Supabase. This takes ~100–500ms.

3. **On success** — `onSettled` fires and calls `invalidateQueries(["creators"])`. This marks the feed cache as stale, triggering a background refetch. The refetch gets the authoritative data from the server (including the real follower count). The UI eventually reconciles.

4. **On error** (network fails, rate-limited):
   - `onError` fires and calls `setQueryData(["creators"], context.previous)`, restoring the exact cache snapshot from before the mutation. The button snaps back from "Unfollow" to "Follow" and the follower count reverts. The user sees the failure visually.
   - `onSettled` also fires (it runs regardless of success or error), so `invalidateQueries` still runs. This ensures the cache eventually matches the server even after a rollback.

---

## 6. The Like Mutation — Same Pattern (LikeButton.tsx)

```tsx
onMutate: async () => {
  await queryClient.cancelQueries({ queryKey: ["creators"] });
  const previous = queryClient.getQueryData<Creator[]>(["creators"]);
  queryClient.setQueryData<Creator[]>(["creators"], (old) =>
    old?.map((c) =>
      c.id === creatorId
        ? { ...c, recentPost: { ...c.recentPost, isLiked: !c.recentPost.isLiked, likes: ... } }
        : c
    )
  );
  return { previous };
},
```

Same architecture as Follow. The difference is the data being mutated — it targets `creator.recentPost.isLiked` and `creator.recentPost.likes` instead of the top-level `isFollowed` and `follower_count`.

**Like state is stored in an in-memory Map** (`src/lib/like-store.ts`). This means likes reset on server restart. The server actions `likePost`/`unlikePost` update this Map, and the API route reads from it when serving the feed.

---

## 7. The Refresh Feed Button (RefreshFeedButton.tsx)

```tsx
onClick={() => queryClient.invalidateQueries({ queryKey: ["creators"] })}
```

This does exactly one thing: it tells React Query "the data under `["creators"]` is no longer trustworthy." React Query immediately re-fetches the feed. While the fetch runs, the existing (now stale) cache continues to render — the UI never blanks out.

---

## 8. The Feed Link in Sidebar Also Refreshes (Sidebar.tsx)

```tsx
onClick={
  item.href === "/dashboard"
    ? () => queryClient.invalidateQueries({ queryKey: ["creators"] })
    : undefined
}
```

Clicking "Feed" in the sidebar does the same invalidation as the Refresh button, then navigates to `/dashboard`. The page renders the cached data instantly while the refetch runs in the background.

---

## 9. Server Actions and `revalidatePath` (follow.ts, like.ts)

```ts
revalidatePath("/dashboard");
```

Both `followCreator` and `unfollowCreator` call `revalidatePath("/dashboard")` after the database operation. This tells Next.js to purge the server-side cache for the dashboard route. Combined with `invalidateQueries` on the client, the data is refreshed on both sides.

Note: The like server actions also call `revalidatePath`, but since likes are purely in-memory, this is mostly for consistency.

---

## 10. How the Pieces Fit Together — Full Request/Response Flow

```
User clicks Follow
  │
  ├─► onMutate: cancel refetch, save snapshot, flip isFollowed
  │     └─► Button instantly shows "Unfollow"
  │
  ├─► mutationFn: POST to server (followCreator action)
  │     ├─► Rate limiter check
  │     ├─► Supabase insert into follows table
  │     └─► revalidatePath("/dashboard")
  │
  ├─► onError?  → restore snapshot from context.previous
  │               └─► Button snaps back to "Follow"
  │
  └─► onSettled: invalidateQueries(["creators"])
        └─► Background refetch runs
              └─► Feed updates with server-authoritative data
```

---

## Summary Table

| Concept | Implementation | File |
|---|---|---|
| Query key (feed) | `["creators"]` | `CreatorsFeed.tsx` |
| Query key (detail) | `["creator", id]` | `CreatorCard.tsx`, `CreatorHoverCard.tsx` |
| Stale time | `0` (instant stale) | `providers.tsx` |
| GC time | 5 minutes | `providers.tsx` |
| Optimistic update | `onMutate` → `setQueryData` | `FollowButton.tsx`, `LikeButton.tsx` |
| Rollback | `previous` snapshot → `onError` → `setQueryData` | `FollowButton.tsx`, `LikeButton.tsx` |
| Cache invalidation | `invalidateQueries(["creators"])` | `RefreshFeedButton.tsx`, `Sidebar.tsx`, `FollowButton.tsx`, `LikeButton.tsx` |
| Prefetching | `prefetchQuery(["creator", id])` on hover | `CreatorCard.tsx` |
| Background refetch | `refetchOnWindowFocus: true` | `providers.tsx` |
| Artificial delay | `800 + Math.random() * 400` ms | `api/creators/route.ts` |
