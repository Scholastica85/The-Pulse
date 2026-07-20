import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimiter, extractIP } from "@/lib/rate-limiter";
import { loginSchema } from "@/lib/auth-schemas";

const LOGIN_LIMIT = { maxRequests: 5, windowMs: 60_000 };

export async function POST(req: NextRequest) {
  const ip = extractIP(req);
  const { allowed, retryAfter } = rateLimiter(ip, LOGIN_LIMIT);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user?.email_confirmed_at) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Please verify your email before signing in." },
      { status: 403 }
    );
  }

  return NextResponse.json({ success: true });
}
