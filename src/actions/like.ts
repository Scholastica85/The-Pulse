"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { setLike } from "@/lib/like-store";

const postIdSchema = z.string().min(1).max(100);

export async function likePost(postId: string) {
  if (!postIdSchema.safeParse(postId).success) return;
  setLike(postId, true);
  revalidatePath("/dashboard");
}

export async function unlikePost(postId: string) {
  if (!postIdSchema.safeParse(postId).success) return;
  setLike(postId, false);
  revalidatePath("/dashboard");
}
