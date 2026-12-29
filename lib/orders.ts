import { supabaseService } from "./supabase";

/** Confirm a paid order exactly once: guarded by payment_status transition.
 *  Stock was reserved at checkout; confirmation converts reservation to sale. */
export async function confirmPaidOrder(orderId: string, razorpayPaymentId: string): Promise<{ ok: boolean; orderCode?: string; already?: boolean }> {
  const db = supabaseService();
  if (!db) return { ok: false };
  const { data: order } = await db.from("orders").select("id,order_code,payment_status,status,stock_state").eq("id", orderId).maybeSingle();
  if (!order) return { ok: false };
  if (order.payment_status === "paid") return { ok: true, orderCode: order.order_code, already: true };
  const { data: updated } = await db.from("orders")
    .update({ payment_status: "paid", status: "Order Placed", stock_state: "confirmed", updated_at: new Date().toISOString() })
    .eq("id", orderId).eq("payment_status", "pending").select("order_code").maybeSingle();
  if (!updated) { // lost the race — another path already confirmed it
    const { data: again } = await db.from("orders").select("order_code,payment_status").eq("id", orderId).maybeSingle();
    return { ok: again?.payment_status === "paid", orderCode: again?.order_code, already: true };
  }
  const { data: items } = await db.from("order_items").select("variant_id,quantity").eq("order_id", orderId);
  for (const item of items ?? []) {
    if (item.variant_id) await db.rpc("confirm_stock", { p_variant: item.variant_id, p_qty: item.quantity });
  }
  await db.from("payments").update({ status: "captured", razorpay_payment_id: razorpayPaymentId, updated_at: new Date().toISOString() })
    .eq("order_id", orderId);
  return { ok: true, orderCode: updated.order_code };
}

/** Mark payment failed and release the stock reservation exactly once. */
export async function failPendingOrder(orderId: string): Promise<void> {
  const db = supabaseService();
  if (!db) return;
  const { data: updated } = await db.from("orders")
    .update({ payment_status: "failed", status: "Cancelled", stock_state: "released", updated_at: new Date().toISOString() })
    .eq("id", orderId).eq("payment_status", "pending").eq("stock_state", "reserved").select("id").maybeSingle();
  if (!updated) return;
  const { data: items } = await db.from("order_items").select("variant_id,quantity").eq("order_id", orderId);
  for (const item of items ?? []) {
    if (item.variant_id) await db.rpc("release_stock", { p_variant: item.variant_id, p_qty: item.quantity });
  }
  await db.from("payments").update({ status: "failed", updated_at: new Date().toISOString() }).eq("order_id", orderId);
}
