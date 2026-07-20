"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SplashPage() {
  const router = useRouter();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFadeOut(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (fadeOut) {
      const timer = setTimeout(() => router.push("/login"), 500);
      return () => clearTimeout(timer);
    }
  }, [fadeOut, router]);

  return (
    <div
      className={`flex min-h-screen items-center justify-center transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full border-2 border-[#d4a44a]/30 animate-pulse-ring" />
        <div className="absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 border-[#d4a44a]/20 animate-pulse-ring" style={{ animationDelay: "0.6s" }} />
        <div className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border-2 border-[#d4a44a]/10 animate-pulse-ring" style={{ animationDelay: "1.2s" }} />
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-[#322110] dark:text-[#f5f0ea] relative z-10">
          The Pulse
        </h1>
      </div>
    </div>
  );
}
