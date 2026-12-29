import { supabaseAnon } from "./supabase";
import { getSettings } from "./settings";
import { shippingTableText } from "./shipping";
// Editable in Admin → Pages (site_pages table). Bracketed items need Revanth's confirmation;
// no return/refund/shipping commitment is invented here.
export const POLICY_DEFAULTS: Record<string, { title: string; body: string }> = {
  about: { title: "About Us", body: "LikhisWardrobe is a women's clothing brand from India, bringing everyday-elegant short tops, single pieces, 2 piece and 3 piece sets at honest prices.\n\n[NEEDS YOUR CONFIRMATION: your brand story, city, and since when you have been selling.]" },
  contact: { title: "Contact Us", body: "Email: likhiswardrobe@gmail.com\nInstagram: @likhiswardrobe\n\n[NEEDS YOUR CONFIRMATION: WhatsApp number and support hours.]\n\nWe are a prepaid-only store — Cash on Delivery is not available." },
  shipping: { title: "Shipping Policy", body: "We ship across India by courier (approx. charges below, based on destination zone and parcel weight; most single items are about 500g). The exact shipping charge for your address is shown at checkout before you pay — no hidden charges.\n\n[NEEDS YOUR CONFIRMATION: dispatch time, delivery time across India, and courier partner name.]" },
  returns: { title: "Return & Exchange Policy", body: "[NEEDS YOUR CONFIRMATION: whether returns/exchanges are accepted, the time window, condition required, size-exchange process, and who pays return shipping.]\n\n[NEEDS YOUR CONFIRMATION: refund method and timeline, if refunds are offered.]" },
  privacy: { title: "Privacy Policy", body: "We collect only the details needed to fulfil your order: name, mobile number, optional WhatsApp number, and delivery address. Payment is processed securely by Razorpay; we never see or store your card, UPI PIN, or bank credentials.\n\n[NEEDS YOUR CONFIRMATION: business name/address for legal notices and a contact email for privacy requests.]" },
  terms: { title: "Terms & Conditions", body: "All orders are prepaid (UPI, cards, net banking and supported wallets via Razorpay). Cash on Delivery is not available. An order is confirmed only after successful payment verification.\n\n[NEEDS YOUR CONFIRMATION: governing law/jurisdiction, order cancellation terms, and pricing-error policy.]" },
};
export async function getPolicy(slug: string): Promise<{ title: string; body: string } | null> {
  const fallback = POLICY_DEFAULTS[slug];
  if (!fallback) return null;
  if (slug === "shipping") {
    // Zone table generated from current Admin shipping settings.
    const settings = await getSettings().catch(() => null);
    const table = shippingTableText(settings?.shipping);
    const db0 = supabaseAnon();
    let body = fallback.body;
    if (db0) {
      try {
        const { data } = await db0.from("site_pages").select("body").eq("slug", slug).maybeSingle();
        if (data?.body) body = data.body;
      } catch { /* default */ }
    }
    if (!body.includes("up to 250g")) body = `${body}\n\n${table}`;
    return { title: "Shipping Policy", body };
  }
  const db = supabaseAnon();
  if (db) {
    try {
      const { data } = await db.from("site_pages").select("title,body").eq("slug", slug).maybeSingle();
      if (data?.body) return data;
    } catch { /* use default */ }
  }
  return fallback;
}
