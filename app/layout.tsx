import type { Metadata } from "next";
import "./globals.css";
import { Header, Footer, WhatsAppButton } from "@/components/Chrome";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "LikhisWardrobe — Women's Clothing", template: "%s | LikhisWardrobe" },
  description: "Short tops, single pieces, 2 piece and 3 piece sets for women. Prepaid orders with secure Razorpay payment, pan-India delivery.",
  openGraph: { title: "LikhisWardrobe", description: "Everyday-elegant women's clothing.", type: "website", siteName: "LikhisWardrobe" },
  twitter: { card: "summary_large_image", title: "LikhisWardrobe", description: "Everyday-elegant women's clothing." },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="mx-auto max-w-6xl px-4">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
