# LikhisWardrobe — E-commerce Website

Production e-commerce site for **LikhisWardrobe** (women's clothing, India):
storefront, Buy Now quick checkout, Razorpay prepaid payments (no COD),
secure admin dashboard, Supabase database. Catalog seeded from the real
LikhisWardrobe Manager catalog verified 29 Dec 2026 (52 products, LW001–LW052).

**Pricing rule (29 Dec 2026):** MRP = Manager selling price + ₹200;
sale price = MRP − ₹100 (customer pays Manager price + ₹100). Manager app
prices are unchanged. Cards/product/checkout show strikethrough MRP, sale
price and “₹100 OFF”; the server always charges the sale price from the DB.

## Stack & why

- **Next.js (App Router) + TypeScript + Tailwind** — one codebase for
  storefront, admin and API routes; SSR/SEO, fast mobile pages, deploys
  natively on Vercel.
- **Supabase (Postgres + Auth + Storage)** — managed Postgres with RLS,
  admin authentication and product-image storage; no server to maintain.
- **Razorpay Checkout** — UPI, cards, net banking, wallets for India;
  orders created and signatures verified **server-side**, webhooks confirm
  payment; secret keys never reach the browser.

## Local development

```bash
npm install
cp .env.example .env.local   # fill values (see below); optional for preview
npm run dev                  # http://localhost:3000
npm test                     # validation, signature, catalog/pricing tests
npm run build                # production build + typecheck
```

Without Supabase/Razorpay env vars the site runs in **read-only preview
mode**: real catalog from `data/catalog.json`, checkout clearly shows
“payments not configured yet”, admin explains setup. No fake orders, ever.

## Supabase setup (brand-new project — never reuse ElAre's)

1. Create a new project at supabase.com.
2. SQL Editor → run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`
   (52 real products, categories Short tops / Single piece / 2 piece / 3 piece,
   stock by size; LW012 negative stock clamped to 0).
3. Storage → create a **public** bucket named `product-images`.
4. Authentication → Users → add the admin user (email + password).
5. Project Settings → API → copy URL, anon key, service-role key into env
   vars; set `ADMIN_EMAILS` to the admin email.

Regenerate seed files after catalog changes: `npm run seed:generate`
(edit tuples in `scripts/generate-seed.mjs`).

Product images: only 4 confident design images are mapped (LW001, LW002,
LW003, LW014 in `public/products/`). Other products show an elegant
placeholder with their code until real photos are uploaded in
Admin → Products (Manager's internal image blobs are not publicly usable).

## Razorpay: test → live

1. Razorpay Dashboard → Settings → API Keys → generate **test** keys
   (`rzp_test_…`). Set `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
2. Settings → Webhooks → add `https://YOUR-DOMAIN/api/webhooks/razorpay`,
   events `payment.captured`, `payment.failed`, `order.paid`; set the
   webhook secret as `RAZORPAY_WEBHOOK_SECRET`.
3. Test with Razorpay test UPI/card; verify order appears in Admin → Orders,
   stock decremented once, failed payment releases stock.
4. Go live: complete Razorpay KYC/activation, generate **live** keys
   (`rzp_live_…`), replace env vars in Vercel, add the live webhook, redeploy,
   place one small real order to verify end-to-end.

Payment safety: amount computed server-side from DB (sale price + shipping),
idempotency key per checkout (no duplicate orders/payments), stock reserved
atomically at checkout, confirmed exactly once on verified payment
(signature + webhook), released on failure, restored on admin cancellation.
An order is never marked paid without signature verification.

## Admin

`/admin` — sign in with the Supabase Auth user whose email is in
`ADMIN_EMAILS` (or `admin_users` table). Dashboard statistics come only from
real order records. Manage products (images, MRP/sale price, stock by size,
active/sold-out), categories, orders (Placed → Processing → Packed →
Shipped → Delivered / Cancelled), settings (shipping charge, WhatsApp
number, announcement) and policy pages.

**Shipping charge** starts unset = `[NEEDS CONFIRMATION]` and checkout stays
blocked until set in Admin → Settings (or `SHIPPING_CHARGE_PAISE`). Policy
pages contain bracketed placeholders until real terms are confirmed — no
return/refund/shipping commitment is invented.

## Deploy (Vercel + custom domain)

1. Push to the new GitHub repo `likhiswardrobe` (private).
2. Vercel → New Project (brand-new, not ElAre's) → import the repo.
3. Add all env vars from `.env.example` (Production), set
   `NEXT_PUBLIC_SITE_URL=https://your-domain`.
4. Deploy, then Settings → Domains → add custom domain, follow DNS steps;
   HTTPS is automatic.
5. Update the Razorpay webhook URL to the live domain and test a real order.

## Backups & security

- Supabase: enable daily backups (Pro plan PITR recommended before scale);
  export `supabase/seed.sql` + periodic `pg_dump` via Supabase CLI.
- RLS: public can read active catalog/settings/pages only; orders, customers,
  payments are service-role-only (server APIs). Admin APIs verify the
  Supabase session + allowlist on every request.
- Secrets live only in env vars; `.env*` (except `.env.example`) is gitignored.

> Note: 4 product photos (LW001, LW002, LW003, LW014) exist locally in public/products/ but could not be pushed through the GitHub connector (binary files unsupported). Upload them via Admin > Products once Supabase Storage is configured, or add them to the repo manually.
