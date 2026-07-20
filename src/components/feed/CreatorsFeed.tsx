"use client";

import { useCreators } from "@/hooks";
import CreatorCard from "./CreatorCard";
import Skeleton from "../ui/Skeleton";

export default function CreatorsFeed() {
  const { data: creators, isPending, isError } = useCreators();

  if (isPending) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-500 text-center py-12">
        Failed to load feed. Try refreshing the page.
      </p>
    );
  }

  if (!creators || creators.length === 0) {
    return (
      <p className="text-sm text-[#8b7d6b] dark:text-[#a09080] text-center py-12">
        No creators found.
      </p>
    );
  }

  return (
    <div>
      <div className="space-y-3">
        {creators.map((creator) => (
          <CreatorCard key={creator.id} creator={creator} />
        ))}
      </div>

    </div>
  );
}
