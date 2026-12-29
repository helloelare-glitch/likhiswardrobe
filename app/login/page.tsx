import { Suspense } from "react";
import type { Metadata } from "next";
import LoginClient from "@/components/LoginClient";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Login", robots: { index: false } };
export default function LoginPage() {
  return <Suspense fallback={<p className="mt-10 text-center text-sm">Loading login…</p>}><LoginClient /></Suspense>;
}
