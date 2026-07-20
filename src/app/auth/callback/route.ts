import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as "signup" | "recovery" | null;
  let next = searchParams.get("next") ?? "/login";
  if (!next.startsWith("/")) next = "/login";

  const supabase = await createClient();

  const isRecovery = next === "/reset-password" || type === "recovery";

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (isRecovery) {
        return NextResponse.redirect(new URL(next, origin));
      }
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL("/login?verified=true", origin));
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      if (isRecovery) {
        return NextResponse.redirect(new URL(next, origin));
      }
      return NextResponse.redirect(new URL("/login?verified=true", origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=verification_failed", origin));
}
