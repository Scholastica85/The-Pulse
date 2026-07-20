# 06-lie-detector.md

## Five Statements — Four True, One False

1. LikeButton's `mutationFn` receives the original `isLiked` value from the component's cache read at render time, not from the cache after `onMutate` flips it.

2. When `onMutate` runs, it cancels in-flight background refetches by calling `cancelQueries`, then snapshots the cache and applies the optimistic update before `mutationFn` executes.

3. The `["creators"]` query uses `staleTime: 10_000`, meaning the cache is considered fresh for 10 seconds after each fetch, and no background refetch for that key will fire during that window.

4. Calling `queryClient.clear()` in the sign-out handler wipes all cached queries including `["creators"]` and `["creator", id]`, so the next user sees skeletons instead of the previous user's data.

5. The sign-out handler's `queryClient.clear()` call runs after `supabase.auth.signOut()` but before `router.push("/login")`, ensuring the in-memory cache is purged before the navigation completes.

## Lie Prediction by Scholastica 

**Statment 3 is the lie.** The `["creators"]` query was configured with `staleTime: 10_000`. The cache was considered instantly stale the moment it was fetched, which is precisely what caused background refetches on every window focus or component mount

## AI Reveal

You identified Statement 3 as the lie — correct. But the reasoning is different than you expected.

The `["creators"]` query was actually updated to `staleTime: 10_000` during the Stage 6 implementation (one of the 4 action items from the cross-check). So that part of the statement is true.

**The real lie** is in the second half: *"no background refetch for that key will fire during that window."* `staleTime` only prevents **automatic** refetches (on mount, window focus, reconnect). It does NOT prevent refetches triggered by `invalidateQueries`. Every mutation's `onSettled` calls `invalidateQueries(["creators"])`, which explicitly marks the query stale and fires a background refetch immediately — regardless of `staleTime`. So refetches still fire during the 10-second window whenever a follow or like mutation completes.

