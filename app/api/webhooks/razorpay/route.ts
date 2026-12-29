import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay-verify";
import { confirmPaidOrder, failPendingOrder } from "@/lib/orders";
import { supabaseService } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !verifyWebhookSignature(raw, signature, secret))
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  const event = JSON.parse(raw);
  const db = supabaseService();
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const payment = event?.payload?.payment?.entity;
  const razorpayOrderId = payment?.order_id;
  if (razorpayOrderId) {
    const { data: order } = await db.from("orders").select("id").eq("razorpay_order_id", razorpayOrderId).maybeSingle();
    if (order) {
      if (event.event === "payment.captured" || event.event === "order.paid")
        await confirmPaidOrder(order.id, payment.id);
      else if (event.event === "payment.failed")
        await failPendingOrder(order.id);
    }
  }
  return NextResponse.json({ received: true });
}
