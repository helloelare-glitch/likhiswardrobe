import { supabaseAnon, supabaseService } from "./supabase";
import { shippingConfigFromSettings, type ShippingConfig } from "./shipping";

export interface SiteSettings {
  shipping: ShippingConfig; // zone defaults exist — checkout no longer blocked by shipping
  whatsappNumber: string | null;
  announcement: string | null;
}
export async function getSettings(): Promise<SiteSettings> {
  const fallback: SiteSettings = {
    shipping: shippingConfigFromSettings({
      shipping_charge_paise: process.env.SHIPPING_CHARGE_PAISE ?? null,
    }),
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
    announcement: process.env.NEXT_PUBLIC_ANNOUNCEMENT || null,
  };
  const db = supabaseService() ?? supabaseAnon();
  if (!db) return fallback;
  try {
    const { data } = await db.from("settings").select("key,value");
    if (!data || data.length === 0) return fallback;
    const map = Object.fromEntries(data.map((r: any) => [r.key, r.value]));
    return {
      shipping: shippingConfigFromSettings(map),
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
