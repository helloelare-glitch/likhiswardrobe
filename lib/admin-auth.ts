import { createClient } from "@supabase/supabase-js";
import { supabaseService } from "./supabase";

/** Verify Bearer token is a signed-in Supabase user on the admin allowlist
 *  (ADMIN_EMAILS env, comma-separated, or admin_users table). */
export async function requireAdmin(req: Request): Promise<{ email: string } | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data, error } = await client.auth.getUser(token);
  const email = data?.user?.email?.toLowerCase();
  if (error || !email) return null;
  const allow = (process.env.ADMIN_EMAILS ?? "likhiswardrobe@gmail.com").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (allow.includes(email)) return { email };
  const db = supabaseService();
  if (db) {
    const { data: row } = await db.from("admin_users").select("email").eq("email", email).maybeSingle();
    if (row) return { email };
  }
  return null;
}
