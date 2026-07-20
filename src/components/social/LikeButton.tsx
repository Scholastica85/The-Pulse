"use client";

import { useLikePost } from "@/hooks";

interface Props {
  postId: string;
  creatorId: string;
}

export default function LikeButton({ postId, creatorId }: Props) {
  const { mutation, isLiked, likes, errorMsg } = useLikePost(postId, creatorId);

  return (
    <div className="relative">
    <button
      onClick={() => mutation.mutate(isLiked)}
      disabled={mutation.isPending}
      className={`flex items-center gap-1 text-sm transition-colors disabled:opacity-50 ${
        isLiked
          ? "text-red-600 dark:text-red-400"
          : "text-[#8b7d6b] dark:text-[#a09080] hover:text-red-500"
      }`}
    >
      <svg className="w-4 h-4" fill={isLiked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      {likes}
    </button>
    {errorMsg && (
      <p className="text-xs text-red-500 mt-1 absolute whitespace-nowrap">{errorMsg}</p>
    )}
    </div>
  );
}
