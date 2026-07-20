"use client";

import type { Creator } from "@/lib/types";
import { useFollowCreator } from "@/hooks";

interface Props {
  creator: Creator;
}

export default function FollowButton({ creator }: Props) {
  const { mutation, errorMsg } = useFollowCreator(creator);

  return (
    <div className="relative">
      <button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
      className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors ${
        creator.isFollowed
          ? "border border-[#e0d6c8] dark:border-[#1a1008] text-[#4a3d30] dark:text-[#d4ccc0] hover:bg-[#f0eae0] dark:hover:bg-[#050302]"
          : "bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] hover:opacity-80"
      } disabled:opacity-50`}
    >
      {creator.isFollowed ? "Unfollow" : "Follow"}
    </button>
    {errorMsg && (
      <p className="text-xs text-red-500 mt-1 absolute whitespace-nowrap">{errorMsg}</p>
    )}
    </div>
  );
}
