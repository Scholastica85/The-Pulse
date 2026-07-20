"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

export function usePrefetchCreator(id: string) {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.prefetchQuery({
      queryKey: ["creator", id],
      queryFn: () => fetch(`/api/creators/${id}`).then((r) => r.json()),
      staleTime: 30_000,
    });
  }, [id, queryClient]);
}
