"use client";

import { useQueryClient } from "@tanstack/react-query";

export function useRefreshFeed() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: ["creators"] });
}
