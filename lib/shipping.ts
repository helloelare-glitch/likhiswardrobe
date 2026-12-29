// Zone-wise shipping from Revanth's DTDC tariff photo (by AIR, approx.,
// effective 01-02-2023). Rates in rupees per slab: 250g / 500g / 1kg / 2kg /
// 3kg, then per-kg beyond 3kg (3–10kg column). Admin can edit every rate in
// Admin → Settings; these are only the defaults.
export type ShippingZone = "chennai" | "tamilnadu" | "south" | "metro" | "roi" | "jammu";
export const ZONE_LABELS: Record<ShippingZone, string> = {
  chennai: "Chennai",
  tamilnadu: "Tamil Nadu (outside Chennai)",
  south: "South — Karnataka, Andhra Pradesh, Telangana, Kerala",
  metro: "Metro — Delhi, Mumbai, Kolkata, Ahmedabad",
  roi: "Rest of India (North / East / West)",
  jammu: "Jammu & Kashmir, Ladakh, Andaman & Nicobar",
};
export const ZONES = Object.keys(ZONE_LABELS) as ShippingZone[];
export const SLABS_GRAMS = [250, 500, 1000, 2000, 3000];
export type ZoneRates = Record<ShippingZone, { slabs: number[]; perKgBeyond: number }>; // rupees
export const DEFAULT_ZONE_RATES: ZoneRates = {
  chennai: { slabs: [40, 50, 60, 100, 130], perKgBeyond: 40 },
  tamilnadu: { slabs: [60, 80, 100, 130, 160], perKgBeyond: 50 },
  south: { slabs: [70, 90, 130, 190, 260], perKgBeyond: 80 },
  metro: { slabs: [100, 150, 250, 420, 520], perKgBeyond: 170 },
  roi: { slabs: [120, 180, 270, 500, 680], perKgBeyond: 190 },
  jammu: { slabs: [140, 200, 300, 520, 700], perKgBeyond: 230 },
};
export interface ShippingConfig {
  mode: "zone" | "flat";
  flatPaise: number | null; // flat-rate override when mode = "flat"
  freeAbovePaise: number | null; // null = OFF (Revanth decides in Admin)
  zoneRates: ZoneRates;
  defaultWeightGrams: number; // per item, unless product has its own weight
}
export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  mode: "zone", flatPaise: null, freeAbovePaise: null,
  zoneRates: DEFAULT_ZONE_RATES, defaultWeightGrams: 500,
};

const norm = (s: string) => (s ?? "").toLowerCase().replace(/[^a-z]/g, "");
const METRO_CITIES = ["delhi", "newdelhi", "mumbai", "bombay", "kolkata", "calcutta", "ahmedabad"];
const SOUTH_STATES = ["karnataka", "andhrapradesh", "telangana", "kerala", "puducherry", "pondicherry"];
const JAMMU_STATES = ["jammuandkashmir", "jammukashmir", "ladakh", "andamanandnicobarislands", "andamanandnicobar"];

export function detectZone(state: string, city: string): ShippingZone {
  const c = norm(city), s = norm(state);
  if (c === "chennai" || c === "madras") return "chennai";
  if (METRO_CITIES.includes(c)) return "metro";
  if (s === "tamilnadu") return "tamilnadu";
  if (SOUTH_STATES.includes(s)) return "south";
  if (JAMMU_STATES.includes(s) || c === "jammu" || c === "srinagar" || c === "portblair") return "jammu";
  if (s === "delhi" || s === "nctofdelhi") return "metro";
  return "roi";
}

export function zoneRateRupees(zone: ShippingZone, weightGrams: number, rates: ZoneRates = DEFAULT_ZONE_RATES): number {
  const r = rates[zone] ?? DEFAULT_ZONE_RATES[zone];
  const w = Math.max(1, weightGrams);
  for (let i = 0; i < SLABS_GRAMS.length; i++) if (w <= SLABS_GRAMS[i]) return r.slabs[i];
  const extraKg = Math.ceil((w - 3000) / 1000);
  return r.slabs[4] + extraKg * r.perKgBeyond;
}

export interface ShippingQuote { paise: number; zone: ShippingZone; zoneLabel: string; weightGrams: number; free: boolean }
export function quoteShipping(opts: {
  state: string; city: string; totalWeightGrams: number; subtotalPaise: number; config?: ShippingConfig;
}): ShippingQuote {
  const cfg = opts.config ?? DEFAULT_SHIPPING_CONFIG;
  const zone = detectZone(opts.state, opts.city);
  const weightGrams = Math.max(1, opts.totalWeightGrams);
  let paise = cfg.mode === "flat" && cfg.flatPaise != null
    ? cfg.flatPaise
    : zoneRateRupees(zone, weightGrams, cfg.zoneRates) * 100;
  const free = cfg.freeAbovePaise != null && cfg.freeAbovePaise > 0 && opts.subtotalPaise >= cfg.freeAbovePaise;
  if (free) paise = 0;
  return { paise, zone, zoneLabel: ZONE_LABELS[zone], weightGrams, free };
}

/** Parse admin-editable shipping settings (settings table key/value) over defaults. */
export function shippingConfigFromSettings(map: Record<string, unknown>): ShippingConfig {
  const cfg: ShippingConfig = { ...DEFAULT_SHIPPING_CONFIG, zoneRates: structuredClone(DEFAULT_ZONE_RATES) };
  if (map.shipping_mode === "flat" || map.shipping_mode === "zone") cfg.mode = map.shipping_mode;
  const num = (v: unknown) => (v == null || v === "" ? null : Number(v));
  cfg.flatPaise = num(map.shipping_flat_paise) ?? num(map.shipping_charge_paise); // legacy flat charge
  if (cfg.flatPaise != null && map.shipping_mode == null && map.shipping_charge_paise != null) cfg.mode = "flat";
  cfg.freeAbovePaise = num(map.shipping_free_above_paise);
  const dw = num(map.shipping_default_weight_grams);
  if (dw && dw > 0) cfg.defaultWeightGrams = dw;
  try {
    const raw = typeof map.shipping_zone_rates === "string" ? JSON.parse(map.shipping_zone_rates) : map.shipping_zone_rates;
    if (raw && typeof raw === "object") {
      for (const z of ZONES) {
        const r = (raw as any)[z];
        if (r && Array.isArray(r.slabs) && r.slabs.length === 5 && r.slabs.every((n: any) => Number.isFinite(Number(n))))
          cfg.zoneRates[z] = { slabs: r.slabs.map(Number), perKgBeyond: Number(r.perKgBeyond) || cfg.zoneRates[z].perKgBeyond };
      }
    }
  } catch { /* keep defaults */ }
  return cfg;
}

export function shippingTableText(cfg: ShippingConfig = DEFAULT_SHIPPING_CONFIG): string {
  const lines = ZONES.map((z) => {
    const r = cfg.zoneRates[z];
    return `${ZONE_LABELS[z]}: up to 250g ₹${r.slabs[0]} · 500g ₹${r.slabs[1]} · 1kg ₹${r.slabs[2]} · 2kg ₹${r.slabs[3]} · 3kg ₹${r.slabs[4]} · above 3kg +₹${r.perKgBeyond}/kg`;
  });
  return `Approximate shipping charges by zone (most single items are about 500g). The exact charge for your address is shown at checkout before payment:\n${lines.join("\n")}` +
    (cfg.freeAbovePaise ? `\nFree shipping on orders of ₹${cfg.freeAbovePaise / 100} and above.` : "");
}
