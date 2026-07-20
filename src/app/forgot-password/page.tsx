"use client";

import { useState } from "react";
import { forgotPasswordSchema } from "@/lib/auth-schemas";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFieldError("");

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);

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
    setSubmitting(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-[#0a0603] rounded-xl shadow-lg border border-[#e0d6c8] dark:border-[#1a1008] p-8">
          {sent ? (
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-[#322110] dark:text-[#f5f0ea]">
                Check Your Inbox
              </h1>
              <p className="text-sm text-[#8b7d6b] dark:text-[#a09080]">
                If an account with that email exists, you&apos;ll find a password reset link in your inbox.
              </p>
              <a
                href="/login"
                className="mt-2 w-full py-3 rounded-lg bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-medium hover:opacity-80 transition-opacity text-center"
              >
                Back to Sign In
              </a>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-center text-[#322110] dark:text-[#f5f0ea] mb-2">
                Reset Password
              </h1>
              <p className="text-sm text-[#8b7d6b] dark:text-[#a09080] text-center mb-8">
                Enter your email and if an account exists, you&apos;ll receive a reset link.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setFieldError(""); }}
                    className={`px-4 py-3 rounded-lg border bg-white dark:bg-[#0a0603] text-[#322110] dark:text-[#f5f0ea] text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a44a] w-full ${
                      fieldError ? "border-red-500 dark:border-red-400" : "border-[#e0d6c8] dark:border-[#1a1008]"
                    }`}
                  />
                  {fieldError && (
                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">{fieldError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-medium hover:opacity-80 transition-opacity disabled:opacity-50"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending...
                    </span>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>

                {error && (
                  <p className="text-sm text-red-600 dark:text-red-400 text-center">
                    {error}
                  </p>
                )}
              </form>

              <a
                href="/login"
                className="block mt-6 text-xs text-[#8b7d6b] dark:text-[#a09080] hover:underline text-center"
              >
                Back to sign in
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
