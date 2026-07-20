import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as "signup" | "recovery" | null;
  const next = searchParams.get("next") ?? "/login";

  const supabase = await createClient();

  const isRecovery = type === "recovery" || next === "/reset-password";

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Auth callback: exchangeCodeForSession failed", error.message);
      return NextResponse.redirect(new URL("/login?error=verification_failed", origin));
    }
    if (isRecovery) {
      return NextResponse.redirect(new URL("/reset-password", origin));
    }
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/auth/verified", origin));
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) {
      console.error("Auth callback: verifyOtp failed", error.message);
      return NextResponse.redirect(new URL("/login?error=verification_failed", origin));
    }
    if (type === "recovery") {
      return NextResponse.redirect(new URL("/login?recovery_verified=true", origin));
    }
    return NextResponse.redirect(new URL("/auth/verified", origin));
  }

  console.error("Auth callback: no code or token_hash received", { code, tokenHash, type });
  return NextResponse.redirect(new URL("/login?error=verification_failed", origin));
}
