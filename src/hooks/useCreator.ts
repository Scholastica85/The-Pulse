"use client";

import { useQuery } from "@tanstack/react-query";
import type { Creator } from "@/lib/types";

export function useCreator(id: string) {
  return useQuery<Creator>({
    queryKey: ["creator", id],
    queryFn: () => fetch(`/api/creators/${id}`).then((r) => r.json()),
  });
}
