"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function VerifiedPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      router.push("/login");
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, router]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-[#0a0603] rounded-xl shadow-lg border border-[#e0d6c8] dark:border-[#1a1008] p-8">
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-[#322110] dark:text-[#f5f0ea]">
              Email Verified
            </h1>
            <p className="text-sm text-[#8b7d6b] dark:text-[#a09080]">
              Your email has been successfully verified. You can now sign in to
              your account.
            </p>
            <Link
              href="/login"
              className="mt-2 w-full py-3 rounded-lg bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-medium hover:opacity-80 transition-opacity text-center"
            >
              Go to Sign In
            </Link>
            <p className="text-xs text-[#8b7d6b] dark:text-[#a09080]">
              Redirecting in {countdown}s...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
