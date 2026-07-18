"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { followCreator, unfollowCreator } from "@/actions/follow";
import type { Creator } from "@/lib/types";

interface Props {
  creator: Creator;
}

export default function FollowButton({ creator }: Props) {
  const queryClient = useQueryClient();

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
            ? {
                ...c,
                isFollowed: !c.isFollowed,
                follower_count: c.isFollowed
                  ? c.follower_count - 1
                  : c.follower_count + 1,
              }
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

  return (
    <button
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors ${
        creator.isFollowed
          ? "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          : "bg-black dark:bg-white text-white dark:text-black hover:opacity-80"
      } disabled:opacity-50`}
    >
      {creator.isFollowed ? "Unfollow" : "Follow"}
    </button>
  );
}
