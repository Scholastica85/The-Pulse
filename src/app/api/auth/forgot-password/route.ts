import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimiter, extractIP } from "@/lib/rate-limiter";
import { forgotPasswordSchema } from "@/lib/auth-schemas";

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

  const body = await req.json();
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { email } = parsed.data;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to process request. Please try again." },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true });
}
