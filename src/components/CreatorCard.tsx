"use client";

import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import type { Creator } from "@/lib/types";
import FollowButton from "./FollowButton";
import { useCallback, useState } from "react";

interface Props {
  creator: Creator;
}

export default function CreatorCard({ creator }: Props) {
  const queryClient = useQueryClient();
  const [imgError, setImgError] = useState(false);

  const prefetch = useCallback(() => {
    queryClient.prefetchQuery({
      queryKey: ["creator", creator.id],
      queryFn: () =>
        fetch(`/api/creators/${creator.id}`).then((r) => r.json()),
      staleTime: 30_000,
    });
  }, [creator.id, queryClient]);

  const avatarSrc = creator.avatar_url?.startsWith("/")
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(creator.name)}&background=random`
    : creator.avatar_url;

  return (
    <div
      onMouseEnter={prefetch}
      className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-black transition-colors"
    >
      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-500 dark:text-gray-400 shrink-0 overflow-hidden">
        {imgError ? (
          <span>{creator.name.charAt(0)}</span>
        ) : (
          <Image
            src={avatarSrc}
            alt={creator.name}
            width={48}
            height={48}
            className="w-full h-full object-cover"
            unoptimized
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-black dark:text-white truncate">
          {creator.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {creator.follower_count.toLocaleString()} followers ·{" "}
          {creator.recent_post_count} posts
        </p>
      </div>

      <FollowButton creator={creator} />
    </div>
  );
}
