import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { supabaseService, paymentsConfigured, supabaseConfigured } from "@/lib/supabase";
import { getRequestUser } from "@/lib/supabase-server";
import { quoteShipping } from "@/lib/shipping";
import { getSettings } from "@/lib/settings";
import { validateCheckout, normalizePhone, type CheckoutInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  return NextResponse.json({ paymentsConfigured: paymentsConfigured(), shipping: s.shipping });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as CheckoutInput | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const errors = validateCheckout(body);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  if (!paymentsConfigured())
    return NextResponse.json({ error: "Online payments are not configured yet. No order was created." }, { status: 503 });
  const settings = await getSettings();
  // Login is required to place an order (verified server-side).
  const user = await getRequestUser(req);
  if (supabaseConfigured() && !user)
    return NextResponse.json({ error: "Please login with Google or mobile OTP to place your order.", loginRequired: true }, { status: 401 });
  const db = supabaseService()!;

  // Idempotency: same key returns the same pending order / Razorpay order.
  const { data: existing } = await db.from("orders")
    .select("id,order_code,total_paise,payment_status,razorpay_order_id")
    .eq("idempotency_key", body.idempotencyKey).maybeSingle();
  if (existing) {
    if (existing.payment_status === "paid")
      return NextResponse.json({ error: "This order is already paid. Please do not pay again.", orderCode: existing.order_code }, { status: 409 });
    if (existing.razorpay_order_id)
      return NextResponse.json({ orderId: existing.id, orderCode: existing.order_code, razorpayOrderId: existing.razorpay_order_id, amountPaise: existing.total_paise, razorpayKeyId: process.env.RAZORPAY_KEY_ID });
  }

  // Server-side price from DB — client price is never trusted. Customer pays sale price.
  const { data: product } = await db.from("products")
    .select("id,code,name,price_paise,discount_price_paise,is_active,weight_grams")
    .eq("code", body.code).maybeSingle();
  if (!product || !product.is_active) return NextResponse.json({ error: "Product not available." }, { status: 404 });
  const { data: variant } = await db.from("product_variants")
    .select("id,size,colour,stock,reserved").eq("product_id", product.id).eq("size", body.size).eq("colour", body.colour ?? "").maybeSingle();
  if (!variant) return NextResponse.json({ error: "Selected size is not available." }, { status: 404 });
  if (variant.stock - variant.reserved < body.quantity)
    return NextResponse.json({ error: "Sorry, that size just sold out." }, { status: 409 });

  const unitPaise = product.discount_price_paise ?? product.price_paise;
  // Shipping recomputed server-side from zone + weight — client value never trusted.
  const quote = quoteShipping({
    state: body.state, city: body.city,
    totalWeightGrams: (product.weight_grams ?? settings.shipping.defaultWeightGrams) * body.quantity,
    subtotalPaise: unitPaise * body.quantity, config: settings.shipping,
  });
  const shippingPaise = quote.paise;
  const totalPaise = unitPaise * body.quantity + shippingPaise;
  const orderCode = `LW-${Date.now().toString(36).toUpperCase()}`;

  const { data: customer } = await db.from("customers").insert({
    user_id: user?.id ?? null,
    name: body.name.trim(), mobile: normalizePhone(body.mobile),
    whatsapp: body.whatsapp ? normalizePhone(body.whatsapp) : null,
    address: body.address.trim(), city: body.city.trim(), state: body.state.trim(), pin_code: body.pinCode,
  }).select("id").single();

  // Reserve stock atomically (RPC checks availability under row lock).
  const { data: reserved, error: reserveErr } = await db.rpc("reserve_stock", { p_variant: variant.id, p_qty: body.quantity });
  if (reserveErr || reserved !== true)
    return NextResponse.json({ error: "Sorry, that size just sold out." }, { status: 409 });

  const { data: order, error: orderErr } = await db.from("orders").insert({
    order_code: orderCode, customer_id: customer?.id ?? null, user_id: user?.id ?? null,
    customer_name: body.name.trim(), mobile: normalizePhone(body.mobile),
    whatsapp: body.whatsapp ? normalizePhone(body.whatsapp) : null,
    address: body.address.trim(), city: body.city.trim(), state: body.state.trim(), pin_code: body.pinCode,
    subtotal_paise: unitPaise * body.quantity, shipping_paise: shippingPaise,
    total_paise: totalPaise, status: "Order Placed", payment_status: "pending",
    stock_state: "reserved", idempotency_key: body.idempotencyKey,
  }).select("id,order_code").single();
  if (orderErr || !order) {
    await db.rpc("release_stock", { p_variant: variant.id, p_qty: body.quantity });
    return NextResponse.json({ error: "Could not create order. Please try again." }, { status: 500 });
  }
  if (user) await db.from("profiles").upsert({
    id: user.id, email: user.email ?? null, full_name: body.name.trim(),
    phone: normalizePhone(body.mobile), whatsapp: body.whatsapp ? normalizePhone(body.whatsapp) : null,
    address: body.address.trim(), city: body.city.trim(), state: body.state.trim(), pin_code: body.pinCode,
    updated_at: new Date().toISOString(),
  });
  await db.from("order_items").insert({
    order_id: order.id, product_id: product.id, variant_id: variant.id,
    product_code: product.code, product_name: product.name, size: body.size,
    colour: body.colour ?? "", quantity: body.quantity, unit_price_paise: unitPaise,
  });

  try {
    const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
    const rzpOrder = await rzp.orders.create({ amount: totalPaise, currency: "INR", receipt: orderCode, notes: { order_code: orderCode } });
    await db.from("orders").update({ razorpay_order_id: rzpOrder.id }).eq("id", order.id);
    await db.from("payments").insert({ order_id: order.id, razorpay_order_id: rzpOrder.id, amount_paise: totalPaise, status: "created" });
    return NextResponse.json({ orderId: order.id, orderCode, razorpayOrderId: rzpOrder.id, amountPaise: totalPaise, razorpayKeyId: process.env.RAZORPAY_KEY_ID });
  } catch {
    await db.rpc("release_stock", { p_variant: variant.id, p_qty: body.quantity });
    await db.from("orders").update({ payment_status: "failed", status: "Cancelled", stock_state: "released" }).eq("id", order.id);
    return NextResponse.json({ error: "Payment gateway could not start. No amount was charged — please try again." }, { status: 502 });
  }
}
