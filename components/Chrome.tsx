import Link from "next/link";
import { CATEGORIES } from "@/lib/types";
import { getSettings, whatsappLink } from "@/lib/settings";
import AuthNav from "./AuthNav";

export async function Header() {
  const s = await getSettings();
  return (
    <header className="sticky top-0 z-40 border-b border-beige/70 bg-cream/95 backdrop-blur">
      {s.announcement && <div className="bg-cocoa px-4 py-2 text-center text-xs font-medium tracking-wide text-ivory">{s.announcement}</div>}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display text-xl sm:text-2xl">Likhis<span className="text-gold">Wardrobe</span></Link>
        <nav className="hidden items-center gap-5 text-sm md:flex">
          <Link href="/shop" className="hover:text-gold">Shop All</Link>
          {CATEGORIES.map((c) => <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="hover:text-gold">{c}</Link>)}
          <Link href="/shop?collection=new" className="hover:text-gold">New Arrivals</Link>
          <Link href="/shop?collection=sale" className="font-semibold text-rose hover:text-gold">Sale</Link>
        </nav>
        <div className="flex items-center gap-2">
          <AuthNav />
          <Link href="/shop" className="btn-outline !px-4 !py-2 md:hidden">Shop</Link>
          <a href="https://www.instagram.com/likhiswardrobe" target="_blank" rel="noreferrer" className="btn-outline !px-4 !py-2">Instagram</a>
        </div>
      </div>
      <nav className="flex gap-4 overflow-x-auto px-4 pb-3 text-sm md:hidden">
        {CATEGORIES.map((c) => <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="whitespace-nowrap">{c}</Link>)}
        <Link href="/shop?collection=new" className="whitespace-nowrap">New Arrivals</Link>
        <Link href="/shop?collection=sale" className="whitespace-nowrap font-semibold">Sale</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  const links: [string, string][] = [
    ["About Us", "/policies/about"], ["Contact Us", "/policies/contact"],
    ["Shipping Policy", "/policies/shipping"], ["Return & Exchange", "/policies/returns"],
    ["Privacy Policy", "/policies/privacy"], ["Terms & Conditions", "/policies/terms"],
  ];
  return (
    <footer className="mt-16 border-t border-beige bg-ivory">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl">Likhis<span className="text-gold">Wardrobe</span></p>
          <p className="mt-2 text-sm text-cocoa/70">Women's clothing, made for everyday elegance. Prepaid orders only — UPI, cards & net banking. No Cash on Delivery.</p>
          <a className="mt-3 inline-block text-sm font-semibold text-gold" href="https://www.instagram.com/likhiswardrobe" target="_blank" rel="noreferrer">@likhiswardrobe on Instagram</a>
        </div>
        <div>
          <p className="label">Shop</p>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.map((c) => <li key={c}><Link href={`/shop?category=${encodeURIComponent(c)}`} className="hover:text-gold">{c}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="label">Help & Policies</p>
          <ul className="space-y-2 text-sm">
            {links.map(([t, h]) => <li key={h}><Link href={h} className="hover:text-gold">{t}</Link></li>)}
          </ul>
        </div>
      </div>
      <p className="border-t border-beige/60 px-4 py-4 text-center text-xs text-cocoa/50">© {new Date().getFullYear()} LikhisWardrobe. Secure payments by Razorpay.</p>
    </footer>
  );
}

export async function WhatsAppButton() {
  const s = await getSettings();
  const link = whatsappLink(s.whatsappNumber, "Hi LikhisWardrobe! I have a question about a product.");
  if (!link) return null; // hidden gracefully until number is configured
  return (
    <a href={link} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105">
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/></svg>
    </a>
  );
}
