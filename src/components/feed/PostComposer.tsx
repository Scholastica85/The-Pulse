"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PostComposer() {
  const [content, setContent] = useState("");
  const [initial, setInitial] = useState("?");

  useEffect(() => {
    createClient().auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setInitial(user.email.charAt(0).toUpperCase());
    });
  }, []);

  return (
    <div className="border-b border-[#e8e0d6] dark:border-[#1a1008]">
      <div className="flex gap-3 px-4 pt-4 pb-2">
        <div className="w-10 h-10 rounded-full bg-[#e8e0d6] dark:bg-[#050302] flex items-center justify-center text-sm font-bold text-[#8b7d6b] dark:text-[#a09080] shrink-0">
          {initial}
        </div>
        <div className="flex-1 min-w-0">
          <textarea
            placeholder="What's happening?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full resize-none bg-transparent text-base text-[#322110] dark:text-[#f5f0ea] placeholder-[#8b7d6b] dark:placeholder-[#a09080] outline-none"
          />
          <div className="flex items-center justify-between pt-2 pb-1 border-t border-[#f0eae0] dark:border-[#1a1008]">
            <div className="flex items-center gap-1">
              <button className="p-2 rounded-full text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#322110] hover:text-[#322110] dark:hover:text-[#d4a44a] transition-colors" title="Media">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </button>
              <button className="p-2 rounded-full text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#322110] hover:text-[#322110] dark:hover:text-[#d4a44a] transition-colors" title="GIF">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                </svg>
              </button>
              <button className="p-2 rounded-full text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#322110] hover:text-[#322110] dark:hover:text-[#d4a44a] transition-colors" title="Poll">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="9" x2="20" y2="9" />
                  <line x1="4" y1="15" x2="20" y2="15" />
                  <line x1="4" y1="3" x2="20" y2="3" />
                  <line x1="4" y1="21" x2="12" y2="21" />
                </svg>
              </button>
            </div>
            <button
              disabled={!content.trim()}
              className="px-5 py-1.5 rounded-full bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-semibold disabled:opacity-40 hover:opacity-80 transition-opacity"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
