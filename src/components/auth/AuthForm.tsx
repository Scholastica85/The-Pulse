"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loginSchema, signupSchema } from "@/lib/auth-schemas";

type FieldErrors = Partial<Record<string, string>>;

export default function AuthForm({ defaultMode }: { defaultMode: "signin" | "signup" }) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const fromVerified =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("verified") === "true";

  const [verified, setVerified] = useState(fromVerified);

  function validate(): boolean {
    const schema = defaultMode === "signin" ? loginSchema : signupSchema;
    const result = schema.safeParse({ email, password });
    if (!result.success) {
      const errors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        if (!errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return false;
    }
    setFieldErrors({});
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setVerified(false);

    if (!validate()) return;

    setSubmitting(true);

    if (defaultMode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        setError("Unable to create account. Please try again.");
      } else {
        setMessage("A verification email has been sent to your email.");
      }
      setSubmitting(false);
    } else {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        router.push("/dashboard");
      } else if (res.status === 429) {
        setError("Too many login attempts. Try again later.");
      } else if (res.status === 403) {
        setError("Please verify your email before signing in.");
      } else {
        setError("Invalid email or password.");
      }
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-[#322110] dark:text-[#f5f0ea] mb-8">
          The Pulse
        </h1>

        <div className="flex mb-6 border-b border-[#e0d6c8] dark:border-[#1a1008]">
          <Link
            href="/login"
            className={`flex-1 pb-2 text-sm font-medium text-center ${
              defaultMode === "signin"
                ? "text-[#322110] dark:text-[#f5f0ea] border-b-2 border-[#322110] dark:border-[#d4a44a]"
                : "text-[#8b7d6b] dark:text-[#a09080]"
            }`}
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className={`flex-1 pb-2 text-sm font-medium text-center ${
              defaultMode === "signup"
                ? "text-[#322110] dark:text-[#f5f0ea] border-b-2 border-[#322110] dark:border-[#d4a44a]"
                : "text-[#8b7d6b] dark:text-[#a09080]"
            }`}
          >
            Sign Up
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldErrors((prev) => ({ ...prev, email: "" })); }}
              className={`px-4 py-3 rounded-lg border bg-white dark:bg-[#0a0603] text-[#322110] dark:text-[#f5f0ea] text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a44a] w-full ${
                fieldErrors.email ? "border-red-500 dark:border-red-400" : "border-[#e0d6c8] dark:border-[#1a1008]"
              }`}
            />
            {fieldErrors.email && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setFieldErrors((prev) => ({ ...prev, password: "" })); }}
              className={`px-4 py-3 rounded-lg border bg-white dark:bg-[#0a0603] text-[#322110] dark:text-[#f5f0ea] text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a44a] w-full ${
                fieldErrors.password ? "border-red-500 dark:border-red-400" : "border-[#e0d6c8] dark:border-[#1a1008]"
              }`}
            />
            {fieldErrors.password && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          {defaultMode === "signin" && (
            <a
              href="/forgot-password"
              className="text-xs text-[#8b7d6b] dark:text-[#a09080] hover:underline self-end"
            >
              Forgot password?
            </a>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full py-3 rounded-lg bg-[#322110] dark:bg-[#d4a44a] text-white dark:text-[#1a0f08] text-sm font-medium hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {defaultMode === "signin" ? "Signing in..." : "Creating account..."}
              </span>
            ) : (
              defaultMode === "signin" ? "Sign In" : "Create Account"
            )}
          </button>

          {verified && (
            <p className="text-sm text-green-600 dark:text-green-400 text-center">
              Email verified! You can now sign in.
            </p>
          )}
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 text-center">
              {error}
            </p>
          )}
          {message && (
            <p className="text-sm text-green-600 dark:text-green-400 text-center">
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
