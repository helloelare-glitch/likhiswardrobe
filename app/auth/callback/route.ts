import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/my-orders";
}
/** OAuth (Google) + email magic-link landing: exchange code/token for a
 *  cookie session, then return to where the customer was going. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const db = await supabaseServer();
  if (!db) return NextResponse.redirect(new URL("/login?error=not-configured", url.origin));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  let error: unknown = null;
  if (code) ({ error } = await db.auth.exchangeCodeForSession(code));
  else if (tokenHash && type) ({ error } = await db.auth.verifyOtp({ token_hash: tokenHash, type: type as any }));
  else error = new Error("Missing login code");
  if (error) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next)}&error=login-failed`, url.origin));
  return NextResponse.redirect(new URL(next, url.origin));
}
