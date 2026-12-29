import { Suspense } from "react";
import type { Metadata } from "next";
import LoginClient from "@/components/LoginClient";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };
export default function AdminLoginPage() {
  return <Suspense fallback={<p className="mt-10 text-center text-sm">Loading…</p>}><LoginClient admin /></Suspense>;
}
