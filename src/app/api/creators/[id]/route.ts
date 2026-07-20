import { NextRequest, NextResponse } from "next/server";
import { getCreatorById } from "@/fixtures/mock-data";
import { getLikes } from "@/lib/like-store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const creator = getCreatorById(id);

  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  const liked = getLikes().get(creator.recentPost.id);
  if (liked === true) {
    creator.recentPost.isLiked = true;
    creator.recentPost.likes += 1;
  } else if (liked === false) {
    creator.recentPost.isLiked = false;
  }

  await new Promise((r) => setTimeout(r, 1000));

  return NextResponse.json(creator);
}
