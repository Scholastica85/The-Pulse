"use client";

import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      setSent(true);
    } else if (res.status === 429) {
      setError("Too many requests. Try again later.");
    } else {
      setError("Unable to process request. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-black px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-black dark:text-white mb-2">
          Reset Password
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-8">
          Enter your email and if an account exists, you&apos;ll receive a reset
          link.
        </p>

        {sent ? (
          <p className="text-sm text-green-600 dark:text-green-400 text-center">
            If an account with that email exists, check your inbox for a reset
            link.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:opacity-80 transition-opacity"
            >
              Send Reset Link
            </button>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400 text-center">
                {error}
              </p>
            )}
          </form>
        )}

        <a
          href="/login"
          className="block mt-6 text-xs text-gray-500 dark:text-gray-400 hover:underline text-center"
        >
          Back to sign in
        </a>
      </div>
    </div>
  );
}
