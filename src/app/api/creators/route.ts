import { NextResponse } from "next/server";
import { getAllCreators } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const creators = getAllCreators();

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

  await new Promise((r) => setTimeout(r, 1000));

  return NextResponse.json(creators);
}
