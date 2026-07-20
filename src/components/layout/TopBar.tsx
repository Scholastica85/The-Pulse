"use client";

export default function TopBar() {
  return (
    <header className="hidden lg:block fixed top-0 left-0 right-0 z-50 h-14 border-b border-[#e8e0d6] dark:border-[#1a1008] bg-[#faf6f0]/80 dark:bg-[#050302]/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-full px-6">
        <div className="w-48">
          <h1 className="text-lg font-bold tracking-tight text-[#322110] dark:text-[#f5f0ea]">
            The Pulse
          </h1>
        </div>

        <div className="flex-1 max-w-md mx-auto">
          <div className="relative w-full">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b7d6b] dark:text-[#a09080]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search"
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#f5f0ea] dark:bg-[#0a0603] text-sm text-[#322110] dark:text-[#f5f0ea] placeholder-[#8b7d6b] dark:placeholder-[#a09080] border border-transparent focus:outline-none focus:border-[#d4a44a] dark:focus:border-[#d4a44a] transition-colors"
            />
          </div>
        </div>

        <div className="w-48 flex justify-end">
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-semibold hover:opacity-80 transition-opacity">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Post
          </button>
        </div>
      </div>
    </header>
  );
}
