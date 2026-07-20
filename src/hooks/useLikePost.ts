"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { likePost, unlikePost } from "@/actions/like";
import type { Creator } from "@/lib/types";
import { useState } from "react";

export function useLikePost(postId: string, creatorId: string) {
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (isLiked: boolean) => {
      if (isLiked) {
        await unlikePost(postId);
      } else {
        await likePost(postId);
      }
    },

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["creators"] });

      const previous = queryClient.getQueryData<Creator[]>(["creators"]);

      queryClient.setQueryData<Creator[]>(["creators"], (old) =>
        old?.map((c) =>
          c.id === creatorId
            ? {
                ...c,
                recentPost: {
                  ...c.recentPost,
                  isLiked: !c.recentPost.isLiked,
                  likes: c.recentPost.isLiked
                    ? c.recentPost.likes - 1
                    : c.recentPost.likes + 1,
                },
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

  const creators = queryClient.getQueryData<Creator[]>(["creators"]);
  const creator = creators?.find((c) => c.id === creatorId);
  const isLiked = creator?.recentPost.isLiked ?? false;
  const likes = creator?.recentPost.likes ?? 0;

  return { mutation, isLiked, likes, errorMsg };
}
