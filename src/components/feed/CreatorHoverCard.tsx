"use client";

import { useCreator } from "@/hooks";

interface Props {
  creatorId: string;
}

export default function CreatorHoverCard({ creatorId }: Props) {
  const { data: creator } = useCreator(creatorId);

  return (
    <div className="absolute z-50 w-72 p-4 rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] shadow-lg dark:shadow-2xl">
      {creator ? (
        <>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-[#e8e0d6] dark:bg-[#050302] flex items-center justify-center text-lg font-bold text-[#8b7d6b] dark:text-[#a09080] shrink-0">
              {creator.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-[#322110] dark:text-[#f5f0ea] truncate">
                {creator.name}
              </p>
              <p className="text-sm text-[#8b7d6b] dark:text-[#a09080]">
                {creator.follower_count.toLocaleString()} followers
              </p>
            </div>
          </div>

          {creator.bio && (
            <p className="text-sm text-[#6b5d4e] dark:text-[#a09080] leading-relaxed mb-3">
              {creator.bio}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-[#8b7d6b] dark:text-[#a09080]">
            <span>
              <strong className="text-[#322110] dark:text-[#f5f0ea]">
                {creator.recent_post_count.toLocaleString()}
              </strong>{" "}
              posts
            </span>
            <span>
              <strong className="text-[#322110] dark:text-[#f5f0ea]">
                {creator.follower_count.toLocaleString()}
              </strong>{" "}
              followers
            </span>
          </div>
        </>
      ) : (
        <div className="space-y-2 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#e8e0d6] dark:bg-[#050302]" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-1/2" />
              <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-1/3" />
            </div>
          </div>
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-full" />
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-3/4" />
        </div>
      )}
    </div>
  );
}
