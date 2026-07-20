"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/auth-schemas";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/login");
      } else {
        setLoading(false);
      }
    });
  }, [supabase, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({ password, confirm });
    if (!parsed.success) {
      const errors: Partial<Record<string, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string;
        if (!errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);

    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      setError("Failed to reset password. Try again.");
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/login"), 2000);
    }
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-[#8b7d6b] dark:text-[#a09080]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-[#0a0603] rounded-xl shadow-lg border border-[#e0d6c8] dark:border-[#1a1008] p-8">
          {success ? (
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-[#322110] dark:text-[#f5f0ea]">
                Password Updated
              </h1>
              <p className="text-sm text-green-600 dark:text-green-400">
                Redirecting to sign in...
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-center text-[#322110] dark:text-[#f5f0ea] mb-6">
                Set New Password
              </h1>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <div>
                  <input
                    type="password"
                    placeholder="New password"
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
                <div>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirm}
                    onChange={(e) => { setConfirm(e.target.value); setFieldErrors((prev) => ({ ...prev, confirm: "" })); }}
                    className={`px-4 py-3 rounded-lg border bg-white dark:bg-[#0a0603] text-[#322110] dark:text-[#f5f0ea] text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a44a] w-full ${
                      fieldErrors.confirm ? "border-red-500 dark:border-red-400" : "border-[#e0d6c8] dark:border-[#1a1008]"
                    }`}
                  />
                  {fieldErrors.confirm && (
                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">{fieldErrors.confirm}</p>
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
                      Updating...
                    </span>
                  ) : (
                    "Update Password"
                  )}
                </button>

                {error && (
                  <p className="text-sm text-red-600 dark:text-red-400 text-center">
                    {error}
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
