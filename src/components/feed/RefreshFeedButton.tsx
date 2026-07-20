"use client";

import { useRefreshFeed } from "@/hooks";

export default function RefreshFeedButton() {
  const refresh = useRefreshFeed();

  return (
    <button
      onClick={refresh}
      className="text-sm px-4 py-1.5 rounded-lg border border-[#e0d6c8] dark:border-[#1a1008] text-[#4a3d30] dark:text-[#d4ccc0] hover:bg-[#f0eae0] dark:hover:bg-[#050302] transition-colors"
    >
      Refresh
    </button>
  );
}
