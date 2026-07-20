"use client";

import Image from "next/image";
import type { Creator } from "@/lib/types";
import { usePrefetchCreator } from "@/hooks";
import FollowButton from "../social/FollowButton";
import LikeButton from "../social/LikeButton";
import PostHoverCard from "./PostHoverCard";
import CreatorHoverCard from "./CreatorHoverCard";
import { useCallback, useRef, useState } from "react";

interface Props {
  creator: Creator;
}

export default function CreatorCard({ creator }: Props) {
  const [imgError, setImgError] = useState(false);
  const [showPostPopover, setShowPostPopover] = useState(false);
  const [showCreatorPopover, setShowCreatorPopover] = useState(false);
  const postTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const creatorTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const prefetch = usePrefetchCreator(creator.id);

  const handlePostEnter = useCallback(() => {
    prefetch();
    postTimeoutRef.current = setTimeout(() => setShowPostPopover(true), 300);
  }, [prefetch]);

  const handlePostLeave = useCallback(() => {
    clearTimeout(postTimeoutRef.current);
    setShowPostPopover(false);
  }, []);

  const handleCreatorEnter = useCallback(() => {
    prefetch();
    creatorTimeoutRef.current = setTimeout(() => setShowCreatorPopover(true), 300);
  }, [prefetch]);

  const handleCreatorLeave = useCallback(() => {
    clearTimeout(creatorTimeoutRef.current);
    setShowCreatorPopover(false);
  }, []);

  const avatarSrc = creator.avatar_url?.startsWith("/")
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(creator.name)}&background=random`
    : creator.avatar_url;

  const postDate = new Date(creator.recentPost.createdAt);
  const timeAgo = getTimeAgo(postDate);

  return (
    <div
      onMouseEnter={prefetch}
      className="p-4 rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] transition-colors"
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className="flex items-center gap-3 flex-1 min-w-0 relative"
          onMouseEnter={handleCreatorEnter}
          onMouseLeave={handleCreatorLeave}
        >
          <div className="w-10 h-10 rounded-full bg-[#e8e0d6] dark:bg-[#050302] flex items-center justify-center text-sm font-bold text-[#8b7d6b] dark:text-[#a09080] shrink-0 overflow-hidden cursor-pointer">
            {imgError ? (
              <span>{creator.name.charAt(0)}</span>
            ) : (
              <Image
                src={avatarSrc}
                alt={creator.name}
                width={40}
                height={40}
                className="w-full h-full object-cover"
                unoptimized
                onError={() => setImgError(true)}
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#322110] dark:text-[#f5f0ea] truncate cursor-pointer">
              {creator.name}
            </p>
            <p className="text-xs text-[#8b7d6b] dark:text-[#a09080]">
              {creator.follower_count.toLocaleString()} followers · {timeAgo}
            </p>
          </div>
          {showCreatorPopover && (
            <div className="absolute left-0 bottom-full mb-2 z-50">
              <CreatorHoverCard creatorId={creator.id} />
            </div>
          )}
        </div>
        <FollowButton creator={creator} />
      </div>

      <div
        className="relative"
        onMouseEnter={handlePostEnter}
        onMouseLeave={handlePostLeave}
      >
        <p className="text-sm text-[#4a3d30] dark:text-[#d4ccc0] leading-relaxed line-clamp-3 mb-3">
          {creator.recentPost.content}
        </p>

        <a
          href={`/post/${creator.recentPost.id}`}
          className="text-sm text-[#8b7d6b] dark:text-[#a09080] hover:text-[#322110] dark:hover:text-[#f5f0ea] transition-colors"
        >
          See full post &rarr;
        </a>

        {showPostPopover && (
          <div className="absolute left-0 bottom-full mb-2 z-50">
            <PostHoverCard
              creatorId={creator.id}
              postId={creator.recentPost.id}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[#f0eae0] dark:border-[#1a1008]">
        <LikeButton postId={creator.recentPost.id} creatorId={creator.id} />

        <div className="flex items-center gap-1 text-sm text-[#8b7d6b] dark:text-[#a09080]">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {creator.recentPost.views.toLocaleString()}
        </div>

        <div className="ml-auto text-[11px] text-[#8b7d6b] dark:text-[#a09080] tabular-nums flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500" />
          {creator.fetchedAt}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
}
