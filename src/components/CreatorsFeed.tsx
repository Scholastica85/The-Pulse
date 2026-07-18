"use client";

import { useQuery } from "@tanstack/react-query";
import type { Creator } from "@/lib/types";
import CreatorCard from "./CreatorCard";
import Skeleton from "./Skeleton";

export default function CreatorsFeed() {
  const { data: creators, isLoading } = useQuery<Creator[]>({
    queryKey: ["creators"],
    queryFn: () => fetch("/api/creators").then((r) => r.json()),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} />
        ))}
      </div>
    );
  }

  if (!creators || creators.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-12">
        No creators found.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {creators.map((creator) => (
        <CreatorCard key={creator.id} creator={creator} />
      ))}
    </div>
  );
}
