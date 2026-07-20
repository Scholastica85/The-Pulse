"use client";

import { useCreator } from "@/hooks";

interface Props {
  creatorId: string;
  postId: string;
}

function splitIntoParagraphs(text: string): [string, string] {
  const mid = Math.floor(text.length / 2);
  const breakAt = text.indexOf(". ", mid);
  if (breakAt === -1 || breakAt >= text.length - 2) {
    const spaceAt = text.lastIndexOf(" ", mid);
    if (spaceAt === -1) return [text, ""];
    return [text.slice(0, spaceAt), text.slice(spaceAt + 1)];
  }
  return [text.slice(0, breakAt + 1), text.slice(breakAt + 2)];
}

export default function PostHoverCard({ creatorId, postId }: Props) {
  const { data: creator } = useCreator(creatorId);

  return (
    <div className="absolute z-50 w-96 p-5 rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] shadow-lg dark:shadow-2xl">
      {creator ? (
        <>
          {(() => {
            const [p1, p2] = splitIntoParagraphs(creator.recentPost.content);
            return (
              <>
                <p className="text-sm text-[#4a3d30] dark:text-[#d4ccc0] leading-relaxed mb-3">
                  {p1}
                </p>
                {p2 && (
                  <p className="text-sm text-[#4a3d30] dark:text-[#d4ccc0] leading-relaxed mb-3">
                    {p2}
                  </p>
                )}
              </>
            );
          })()}
          <a
            href={`/post/${postId}`}
            className="inline-block text-sm font-medium text-[#322110] dark:text-[#d4a44a] hover:underline"
          >
            Read more &rarr;
          </a>
        </>
      ) : (
        <div className="space-y-2 animate-pulse">
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-full" />
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-3/4" />
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-2/3" />
          <div className="h-3 bg-[#e8e0d6] dark:bg-[#050302] rounded w-1/2" />
        </div>
      )}
    </div>
  );
}
