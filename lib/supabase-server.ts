import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { supabaseConfigured } from "./supabase";

/** Server client bound to the visitor's auth cookies (RLS applies). */
export async function supabaseServer(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured()) return null;
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try { list.forEach(({ name, value, options }) => store.set(name, value, options)); }
          catch { /* Server Component render — middleware refreshes the session */ }
        },
      },
    },
  ) as unknown as SupabaseClient;
}

/** Logged-in user from Authorization: Bearer <token> (API calls) or cookies. */
export async function getRequestUser(req?: Request): Promise<User | null> {
  if (!supabaseConfigured()) return null;
  const token = req?.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (token) {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data, error } = await client.auth.getUser(token);
    return error ? null : data.user;
  }
  const db = await supabaseServer();
  if (!db) return null;
  const { data, error } = await db.auth.getUser();
  return error ? null : data.user;
}
