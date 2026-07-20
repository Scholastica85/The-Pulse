"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { followCreator, unfollowCreator } from "@/actions/follow";
import type { Creator } from "@/lib/types";
import { useState } from "react";

export function useFollowCreator(creator: Creator) {
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    onError: (err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["creators"], context.previous);
      }
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
      setTimeout(() => setErrorMsg(null), 3000);
    },

  });

  return { mutation, errorMsg };
}
