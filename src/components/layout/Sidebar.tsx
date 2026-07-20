"use client";

import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  {
    label: "Feed",
    href: "/dashboard",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    label: "Explore",
    href: "/dashboard/explore",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    label: "Following",
    href: "/dashboard/following",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    label: "Bookmarks",
    href: "/dashboard/bookmarks",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

const bottomItems = [
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    queryClient.clear();
    router.push("/login");
  }

  return (
    <>
      <header className="lg:hidden flex items-center h-14 px-4 border-b border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] fixed top-0 left-0 right-0 z-40">
        <h1 className="text-lg font-bold tracking-tight text-[#322110] dark:text-[#f5f0ea]">
          The Pulse
        </h1>
      </header>

      <aside className="hidden lg:flex flex-col fixed top-0 left-0 h-full w-64 border-r border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603] z-40">
        <div className="flex items-center h-14 px-6 border-b border-[#e8e0d6] dark:border-[#1a1008]">
          <h1 className="text-lg font-bold tracking-tight text-[#322110] dark:text-[#f5f0ea]">
            The Pulse
          </h1>
        </div>

        <nav className="flex-1 flex flex-col justify-between py-4">
          <div className="space-y-0.5 px-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={
                    item.href === "/dashboard"
                      ? () => queryClient.invalidateQueries({ queryKey: ["creators"] })
                      : undefined
                  }
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#f5f0ea] dark:bg-[#050302] text-[#322110] dark:text-[#f5f0ea]"
                      : "text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#050302]/50 hover:text-[#322110] dark:hover:text-[#f5f0ea]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          <div className="space-y-0.5 px-3">
            {bottomItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#f5f0ea] dark:bg-[#050302] text-[#322110] dark:text-[#f5f0ea]"
                      : "text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#050302]/50 hover:text-[#322110] dark:hover:text-[#f5f0ea]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              );
            })}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-[#8b7d6b] dark:text-[#a09080] hover:bg-[#f5f0ea] dark:hover:bg-[#050302]/50 hover:text-[#322110] dark:hover:text-[#f5f0ea] transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign out
            </button>
          </div>
        </nav>
      </aside>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#e8e0d6] dark:border-[#1a1008] bg-white dark:bg-[#0a0603]">
        <div className="flex items-center justify-around h-16 px-2">
          {[...navItems, ...bottomItems].slice(0, 5).map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={
                  item.href === "/dashboard"
                    ? () => queryClient.invalidateQueries({ queryKey: ["creators"] })
                    : undefined
                }
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "text-[#322110] dark:text-[#f5f0ea]"
                    : "text-[#8b7d6b] dark:text-[#a09080]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
