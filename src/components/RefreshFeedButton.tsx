"use client";

import { useQueryClient } from "@tanstack/react-query";

export default function RefreshFeedButton() {
  const queryClient = useQueryClient();

  return (
    <button
      onClick={() => queryClient.invalidateQueries({ queryKey: ["creators"] })}
      className="text-sm px-4 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      Refresh Feed
    </button>
  );
}
