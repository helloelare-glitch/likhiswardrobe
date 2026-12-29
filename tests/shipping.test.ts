import { test } from "node:test";
import assert from "node:assert/strict";
import { detectZone, quoteShipping, zoneRateRupees, DEFAULT_SHIPPING_CONFIG } from "../lib/shipping";

const q = (state: string, city: string, grams: number, subtotal = 50000, config = DEFAULT_SHIPPING_CONFIG) =>
  quoteShipping({ state, city, totalWeightGrams: grams, subtotalPaise: subtotal, config }).paise;

test("DTDC zone rates: 1 item = 500g", () => {
  assert.equal(q("Tamil Nadu", "Chennai", 500), 5000);        // Chennai ₹50
  assert.equal(q("Tamil Nadu", "Madurai", 500), 8000);        // Tamil Nadu ₹80
  assert.equal(q("Karnataka", "Bengaluru", 500), 9000);       // South ₹90
  assert.equal(q("Telangana", "Hyderabad", 500), 9000);
  assert.equal(q("Uttar Pradesh", "Lucknow", 500), 18000);    // ROI ₹180
  assert.equal(q("Jammu and Kashmir", "Srinagar", 500), 20000); // Jammu ₹200
  assert.equal(q("Andaman and Nicobar Islands", "Port Blair", 500), 20000);
});
test("weight slabs: 2 items = 1kg, beyond 3kg per-kg", () => {
  assert.equal(q("Tamil Nadu", "Coimbatore", 1000), 10000);   // TN 2 items ₹100
  assert.equal(q("Tamil Nadu", "Chennai", 250), 4000);
  assert.equal(q("Tamil Nadu", "Chennai", 2000), 10000);
  assert.equal(zoneRateRupees("chennai", 4000), 130 + 40);
  assert.equal(zoneRateRupees("roi", 5500), 680 + 3 * 190);
});
test("metro city detection beats state zone", () => {
  assert.equal(detectZone("Maharashtra", "Mumbai"), "metro");
  assert.equal(q("Maharashtra", "Mumbai", 500), 15000);       // Metro ₹150
  assert.equal(detectZone("West Bengal", "Kolkata"), "metro");
  assert.equal(detectZone("Gujarat", "Ahmedabad"), "metro");
  assert.equal(detectZone("Delhi", "New Delhi"), "metro");
  assert.equal(detectZone("Maharashtra", "Pune"), "roi");     // non-metro West = ROI
  assert.equal(detectZone("Tamil Nadu", "Chennai"), "chennai");
});
test("flat override and free-shipping-above settings", () => {
  const flat = { ...DEFAULT_SHIPPING_CONFIG, mode: "flat" as const, flatPaise: 6000 };
  assert.equal(q("Uttar Pradesh", "Lucknow", 500, 50000, flat), 6000);
  const free = { ...DEFAULT_SHIPPING_CONFIG, freeAbovePaise: 99900 };
  assert.equal(q("Tamil Nadu", "Chennai", 500, 99900, free), 0);
  assert.equal(q("Tamil Nadu", "Chennai", 500, 99800, free), 5000);
  assert.equal(q("Tamil Nadu", "Chennai", 500, 500000), 5000); // free OFF by default
});
