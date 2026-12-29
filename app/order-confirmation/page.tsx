import Link from "next/link";
import type { Metadata } from "next";
import { formatINR } from "@/lib/types";
import { getSettings, whatsappLink } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Confirmed", robots: { index: false } };
export default async function ConfirmationPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  const s = await getSettings();
  const wa = whatsappLink(s.whatsappNumber, `Hi LikhisWardrobe! My order ${q.order ?? ""} is confirmed. Please share delivery updates.`);
  return (
    <div className="fade-in mx-auto max-w-xl pt-12 text-center">
      <div className="card p-8">
        <p className="text-4xl">✓</p>
        <h1 className="font-display mt-3 text-3xl">Order confirmed!</h1>
        <p className="mt-2 text-sm text-cocoa/70">Payment verified successfully. Thank you for shopping with LikhisWardrobe.</p>
        <dl className="mt-6 space-y-2 text-left text-sm">
          <div className="flex justify-between"><dt className="text-cocoa/60">Order ID</dt><dd className="font-bold">{q.order || "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-cocoa/60">Payment status</dt><dd className="font-semibold text-green-700">Paid</dd></div>
          <div className="flex justify-between"><dt className="text-cocoa/60">Product</dt><dd>{q.product || "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-cocoa/60">Size / Qty</dt><dd>{q.size || "—"} / {q.qty || "1"}</dd></div>
          {q.total && <div className="flex justify-between"><dt className="text-cocoa/60">Amount paid</dt><dd className="font-bold">{formatINR(parseInt(q.total, 10) || 0)}</dd></div>}
        </dl>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn-primary">WhatsApp us your Order ID</a>}
          <Link href="/shop" className="btn-outline">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
