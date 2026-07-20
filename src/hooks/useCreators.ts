"use client";

import { useQuery } from "@tanstack/react-query";
import type { Creator } from "@/lib/types";

export function useCreators() {
  return useQuery<Creator[]>({
    queryKey: ["creators"],
    queryFn: () => fetch("/api/creators").then((r) => r.json()),
  });
}
