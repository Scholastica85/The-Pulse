"use server";

import { createClient } from "@/lib/supabase/server";
import { rateLimiter } from "@/lib/rate-limiter";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

const FOLLOW_LIMIT = { maxRequests: 10, windowMs: 60_000 };

function getIP(headersList: Headers): string {
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "unknown"
  );
}

export async function followCreator(creatorId: string) {
  const ip = getIP(await headers());
  const { allowed, retryAfter } = rateLimiter(ip, FOLLOW_LIMIT);
  if (!allowed) {
    throw new Error(`Rate limited. Try again in ${retryAfter}s.`);
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("You must be signed in to follow creators.");
  }

  const { error } = await supabase
    .from("follows")
    .insert({ user_id: user.id, creator_id: creatorId });

  if (error) {
    if (error.code === "23505") {
      throw new Error("Already following this creator.");
    }
    throw new Error("Failed to follow creator.");
  }

  revalidatePath("/dashboard");
}

export async function unfollowCreator(creatorId: string) {
  const ip = getIP(await headers());
  const { allowed, retryAfter } = rateLimiter(ip, FOLLOW_LIMIT);
  if (!allowed) {
    throw new Error(`Rate limited. Try again in ${retryAfter}s.`);
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("You must be signed in to unfollow creators.");
  }

  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("user_id", user.id)
    .eq("creator_id", creatorId);

  if (error) {
    throw new Error("Failed to unfollow creator.");
  }

  revalidatePath("/dashboard");
}
