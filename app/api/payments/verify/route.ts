import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSignature } from "@/lib/razorpay-verify";
import { confirmPaidOrder } from "@/lib/orders";
import { supabaseService } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json().catch(() => ({}));
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !supabaseService())
    return NextResponse.json({ verified: false, error: "Payments are not configured yet." }, { status: 503 });
  if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, secret))
    return NextResponse.json({ verified: false, error: "Payment signature verification failed. Order not confirmed." }, { status: 400 });
  const db = supabaseService()!;
  const { data: order } = await db.from("orders").select("id,razorpay_order_id").eq("id", orderId).maybeSingle();
  if (!order || order.razorpay_order_id !== razorpayOrderId)
    return NextResponse.json({ verified: false, error: "Order does not match this payment." }, { status: 400 });
  const result = await confirmPaidOrder(orderId, razorpayPaymentId);
  if (!result.ok) return NextResponse.json({ verified: false, error: "Could not confirm order. Contact us with your payment ID; do not pay again." }, { status: 500 });
  return NextResponse.json({ verified: true, orderCode: result.orderCode });
}
