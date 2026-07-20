import { NextResponse } from "next/server";
import { getAllCreators } from "@/fixtures/mock-data";
import { getLikes } from "@/lib/like-store";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const creators = getAllCreators();
  const likedPosts = getLikes();

  for (const creator of creators) {
    const liked = likedPosts.get(creator.recentPost.id);
    if (liked === true) {
      creator.recentPost.isLiked = true;
      creator.recentPost.likes += 1;
    } else if (liked === false) {
      creator.recentPost.isLiked = false;
    }
  }

  if (user) {
    const { data: follows } = await supabase
      .from("follows")
      .select("creator_id")
      .eq("user_id", user.id);

    const followedIds = new Set(follows?.map((f) => f.creator_id) ?? []);

    for (const creator of creators) {
      creator.isFollowed = followedIds.has(creator.id);
    }
  }

  await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));

  for (let i = creators.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [creators[i], creators[j]] = [creators[j], creators[i]];
  }

  const count = 6 + Math.floor(Math.random() * (creators.length - 5));
  const selected = creators.slice(0, count);

  const now = new Date();
  for (const creator of selected) {
    creator.fetchedAt = now.toLocaleTimeString();
    creator.follower_count += Math.floor(Math.random() * 201) - 100;
    if (creator.follower_count < 0) creator.follower_count = 0;
    creator.recentPost.views += Math.floor(Math.random() * 2001) - 1000;
    if (creator.recentPost.views < 0) creator.recentPost.views = 0;
    creator.recentPost.likes += Math.floor(Math.random() * 51) - 25;
    if (creator.recentPost.likes < 0) creator.recentPost.likes = 0;
  }

  return NextResponse.json(selected);
}
