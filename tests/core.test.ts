import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { validateCheckout } from "../lib/validation";
import { verifyPaymentSignature, verifyWebhookSignature } from "../lib/razorpay-verify";
import { formatINR, salePrice } from "../lib/types";
import catalog from "../data/catalog.json";

const good = { code: "LW014", size: "M", quantity: 1, name: "Test User", mobile: "9876543210",
  address: "12, MG Road, Near Park", city: "Chennai", state: "Tamil Nadu", pinCode: "600001", idempotencyKey: "chk_test_123456" };

test("checkout validation accepts good input, rejects bad mobile/PIN", () => {
  assert.deepEqual(validateCheckout(good), []);
  assert.ok(validateCheckout({ ...good, mobile: "12345" }).length > 0);
  assert.ok(validateCheckout({ ...good, pinCode: "060001" }).length > 0);
  assert.ok(validateCheckout({ ...good, quantity: 0 }).length > 0);
});
test("razorpay payment signature verify", () => {
  const secret = "test_secret";
  const sig = createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
  assert.equal(verifyPaymentSignature("order_1", "pay_1", sig, secret), true);
  assert.equal(verifyPaymentSignature("order_1", "pay_2", sig, secret), false);
  assert.equal(verifyPaymentSignature("order_1", "pay_1", sig, "wrong"), false);
});
test("razorpay webhook signature verify", () => {
  const body = JSON.stringify({ event: "payment.captured" });
  const sig = createHmac("sha256", "whsec").update(body).digest("hex");
  assert.equal(verifyWebhookSignature(body, sig, "whsec"), true);
  assert.equal(verifyWebhookSignature(body + "x", sig, "whsec"), false);
});
test("catalog: 52 products, categories, pricing rule MRP=Manager+200 sale=MRP-100", () => {
  const products = (catalog as any).products;
  assert.equal(products.length, 52);
  const counts: Record<string, number> = {};
  for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;
  assert.deepEqual(counts, { "Short tops": 14, "Single piece": 11, "2 piece": 19, "3 piece": 8 });
  for (const p of products) assert.equal(p.pricePaise - p.discountPricePaise, 10000, p.code);
  const byCode = Object.fromEntries(products.map((p: any) => [p.code, p]));
  assert.equal(byCode.LW014.pricePaise, 46900); assert.equal(salePrice(byCode.LW014), 36900);
  assert.equal(byCode.LW052.pricePaise, 89900); assert.equal(salePrice(byCode.LW052), 79900);
  assert.equal(byCode.LW047.pricePaise, 119900); assert.equal(salePrice(byCode.LW047), 109900);
  const lw012 = byCode.LW012.variants.filter((v: any) => ["XL", "XXL"].includes(v.size));
  assert.ok(lw012.every((v: any) => v.stock === 0), "negative stock clamped");
  assert.equal(formatINR(109900), "₹1,099");
});
