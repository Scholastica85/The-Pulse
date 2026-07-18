import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimiter, extractIP } from "@/lib/rate-limiter";

const FORGOT_LIMIT = { maxRequests: 3, windowMs: 60_000 };

export async function POST(req: NextRequest) {
  const ip = extractIP(req);
  const { allowed, retryAfter } = rateLimiter(ip, FORGOT_LIMIT);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const { email } = await req.json();

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${req.nextUrl.origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to process request. Please try again." },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true });
}
