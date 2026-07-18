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
      className={`flex min-h-screen items-center justify-center bg-white dark:bg-black transition-opacity duration-500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-black dark:text-white">
        The Pulse
      </h1>
    </div>
  );
}
