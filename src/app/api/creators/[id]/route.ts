import { NextRequest, NextResponse } from "next/server";
import { getCreatorById } from "@/lib/mock-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const creator = getCreatorById(id);

  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  await new Promise((r) => setTimeout(r, 1000));

  return NextResponse.json(creator);
}
