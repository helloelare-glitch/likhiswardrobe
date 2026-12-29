"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function AuthNav() {
  const router = useRouter();
  const [label, setLabel] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) { setReady(true); return; }
    const apply = (user: any) => {
      setLabel(user ? (user.user_metadata?.full_name || user.user_metadata?.name || user.email || user.phone || "My Account") : null);
      setReady(true);
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => apply(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);
  if (!ready) return null;
  if (!label) return <Link href="/login" className="btn-outline !px-4 !py-2">Login</Link>;
  return (
    <span className="flex items-center gap-2 text-sm">
      <Link href="/my-orders" className="btn-outline !px-4 !py-2" title={label}>My Orders</Link>
      <button className="hidden font-medium text-cocoa/70 hover:text-gold sm:inline"
        onClick={async () => { await supabaseBrowser()?.auth.signOut(); setLabel(null); router.push("/"); router.refresh(); }}>
        Logout
      </button>
    </span>
  );
}
