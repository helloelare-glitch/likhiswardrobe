import { supabaseAnon, supabaseService } from "./supabase";

export interface SiteSettings {
  shippingChargePaise: number | null; // null = NEEDS CONFIRMATION, checkout blocked
  whatsappNumber: string | null;
  announcement: string | null;
}
export async function getSettings(): Promise<SiteSettings> {
  const envShipping = process.env.SHIPPING_CHARGE_PAISE ? parseInt(process.env.SHIPPING_CHARGE_PAISE, 10) : null;
  const fallback: SiteSettings = {
    shippingChargePaise: Number.isFinite(envShipping as number) ? envShipping : null,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
    announcement: process.env.NEXT_PUBLIC_ANNOUNCEMENT || null,
  };
  const db = supabaseService() ?? supabaseAnon();
  if (!db) return fallback;
  try {
    const { data } = await db.from("settings").select("key,value");
    if (!data) return fallback;
    const map = Object.fromEntries(data.map((r: any) => [r.key, r.value]));
    return {
      shippingChargePaise: map.shipping_charge_paise != null ? Number(map.shipping_charge_paise) : fallback.shippingChargePaise,
      whatsappNumber: map.whatsapp_number || fallback.whatsappNumber,
      announcement: map.announcement || fallback.announcement,
    };
  } catch { return fallback; }
}
export function whatsappLink(number: string | null, text: string): string | null {
  if (!number) return null;
  const digits = number.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}
