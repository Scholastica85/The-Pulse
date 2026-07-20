"use client";

import { useState } from "react";

interface Headline {
  id: string;
  title: string;
  source: string;
  time: string;
}

const headlines: Headline[] = [
  { id: "h1", title: "Major tech merger reshapes the entire industry landscape", source: "TechCrunch", time: "2m ago" },
  { id: "h2", title: "Global markets hit record highs amid economic recovery", source: "Bloomberg", time: "15m ago" },
  { id: "h3", title: "AI research team achieves breakthrough in natural language processing", source: "Wired", time: "28m ago" },
  { id: "h4", title: "New study reveals unexpected benefits of remote work", source: "Harvard Business Review", time: "42m ago" },
  { id: "h5", title: "SpaceX successfully launches first crewed mission to lunar orbit", source: "Reuters", time: "1h ago" },
  { id: "h6", title: "Federal reserve signals potential rate cut in upcoming quarter", source: "Financial Times", time: "1h ago" },
  { id: "h7", title: "Revolutionary battery technology promises 500-mile EV range", source: "The Verge", time: "2h ago" },
  { id: "h8", title: "Global climate summit concludes with landmark emissions agreement", source: "BBC News", time: "2h ago" },
  { id: "h9", title: "Cybersecurity experts warn of new sophisticated phishing campaign", source: "Krebs on Security", time: "3h ago" },
  { id: "h10", title: "Startup raises $200M for quantum computing research lab", source: "PitchBook", time: "3h ago" },
];

const INITIAL_DISPLAY = 5;

export default function RightSidebar() {
  const [showAll, setShowAll] = useState(false);
  const displayed = showAll ? headlines : headlines.slice(0, INITIAL_DISPLAY);

  return (
    <aside className="hidden lg:block w-80 flex-shrink-0 border-l border-[#e8e0d6] dark:border-[#1a1008]">
      <div className="sticky top-14 p-4 space-y-4">
        <div className="rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] bg-[#f5f0ea] dark:bg-[#0a0603] overflow-hidden">
          <div className="p-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8b7d6b] dark:text-[#a09080]">
              Sponsored
            </span>
            <div className="mt-3 aspect-video rounded-lg bg-gradient-to-br from-[#322110] to-[#4a2f15] flex items-center justify-center">
              <span className="text-[#d4a44a] text-lg font-bold tracking-tight">
                Ad
              </span>
            </div>
            <p className="mt-3 text-sm text-[#6b5d4e] dark:text-[#a09080] leading-relaxed">
              Discover the tools and insights top creators use to stay ahead. Elevate your workflow today.
            </p>
            <button className="mt-3 w-full py-2 rounded-lg bg-[#322110] hover:bg-[#26190c] text-white text-sm font-semibold transition-colors">
              Learn more
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] overflow-hidden">
          <h3 className="text-base font-bold text-[#322110] dark:text-[#d4a44a] px-4 pt-4 pb-1">
            On-Pulse Headlines
          </h3>
          <div className="max-h-[360px] overflow-y-auto">
            <div className="divide-y divide-[#f0eae0] dark:divide-[#4a3520]/50">
              {displayed.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="w-full text-left px-4 py-3 hover:bg-[#f5f0ea] dark:hover:bg-[#050302]/50 transition-colors"
                >
                  <p className="text-sm font-medium text-[#322110] dark:text-[#d4ccc0] leading-snug line-clamp-2">
                    {h.title}
                  </p>
                  <p className="text-xs text-[#8b7d6b] dark:text-[#a09080] mt-1.5">
                    {h.source} &middot; {h.time}
                  </p>
                </button>
              ))}
            </div>
          </div>
          {headlines.length > INITIAL_DISPLAY && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="w-full px-4 py-3 text-sm font-semibold text-[#322110] dark:text-[#d4a44a] hover:bg-[#f5f0ea] dark:hover:bg-[#050302]/50 border-t border-[#f0eae0] dark:border-[#1a1008]/50 transition-colors"
            >
              {showAll ? "Show less" : "See more"}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
