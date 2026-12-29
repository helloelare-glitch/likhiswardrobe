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
mode**: real catalog from `data/catalog.json`, login/checkout/admin clearly
show “not configured yet” (shipping quotes still preview correctly).
No fake login and no fake orders, ever.

## Setup for Revanth — step by step (simple, phone-friendly)

You need 3 free accounts: **Supabase** (database + login), **Google Cloud**
(only for "Continue with Google"), and **Razorpay** (payments). Do these
steps in order. Never share secret keys in chat — paste them only into
Vercel / Supabase settings pages.

### Step 1 — Create the database (Supabase, ~5 minutes)
1. Open supabase.com → sign in with **likhiswardrobe@gmail.com** → **New project**.
2. Name: `likhiswardrobe`. Choose a strong database password and save it safely. Region: Mumbai (ap-south-1) if shown.
3. Wait until the project is ready.
4. Left menu → **SQL Editor** → **New query** → paste the full contents of
   `supabase/migrations/0001_init.sql` → **Run**.
5. New query → paste `supabase/seed.sql` → **Run**. (Adds your 52 products.)
6. New query → paste `supabase/migrations/0002_auth_shipping.sql` → **Run**.
   (Adds customer login, profiles, My Orders privacy, shipping zones, and
   makes likhiswardrobe@gmail.com the admin.)
7. Left menu → **Storage** → **New bucket** → name exactly `product-images`
   → tick **Public bucket** → Create. (Product photo uploads go here.)
8. Left menu → **Project Settings → API** → copy these 3 values:
   Project URL, `anon` public key, `service_role` secret key.

### Step 2 — Turn on Google login (~10 minutes)
1. In Supabase: **Authentication → Providers → Google** → turn it ON.
   Keep this page open — it shows a **Callback URL** like
   `https://YOUR_PROJECT.supabase.co/auth/v1/callback`. Copy it.
2. Open console.cloud.google.com (same Gmail) → create a project named
   `likhiswardrobe` → **APIs & Services → OAuth consent screen** → External →
   app name `LikhisWardrobe`, your email → Save.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   → type **Web application** → under **Authorized redirect URIs** paste the
   Supabase Callback URL from step 1 → Create.
4. Copy the **Client ID** and **Client secret** into the Supabase Google
   provider page → Save.
5. In Supabase: **Authentication → URL Configuration**:
   - Site URL: `https://likhiswardrobe.vercel.app`
   - Redirect URLs (add both):
     `https://likhiswardrobe.vercel.app/auth/callback`
     `http://localhost:3000/auth/callback`

### Step 3 — Mobile OTP login (optional, costs money)
Google login is free and recommended. Mobile-number OTP needs an SMS
company (Twilio / MessageBird / Vonage) connected in
**Supabase → Authentication → Providers → Phone**, and every OTP SMS costs
money. The website already has the full mobile OTP screen — it starts
working the day an SMS provider is connected. Until then customers use
Google or email login link. Do not enable Phone without an SMS provider.

### Step 4 — Razorpay (payments)
1. Open razorpay.com → sign up / login → complete KYC when asked.
2. **Settings → API Keys** → generate **Test** keys first (`rzp_test_...`).
3. **Settings → Webhooks → Add**: URL
   `https://likhiswardrobe.vercel.app/api/webhooks/razorpay`,
   events `payment.captured`, `payment.failed`, `order.paid`.
   Copy the webhook secret it shows.

### Step 5 — Put the keys into Vercel (~3 minutes)
Vercel → project **likhiswardrobe** → **Settings → Environment Variables**.
Add each line below (Production + Preview), then **Deployments → Redeploy**:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key (secret) |
| `ADMIN_EMAILS` | `likhiswardrobe@gmail.com` |
| `RAZORPAY_KEY_ID` | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay secret (secret) |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook secret (secret) |
| `NEXT_PUBLIC_SITE_URL` | `https://likhiswardrobe.vercel.app` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Your WhatsApp number, e.g. `91XXXXXXXXXX` |

### Step 6 — Test everything once
1. Open likhiswardrobe.vercel.app → **Login** → Continue with Google. ✅
2. Open a product → select size → **BUY NOW** → checkout shows shipping for
   your city/state → pay with a Razorpay **test** UPI/card.
3. Check **My Orders** shows the order, and `/admin` (login with
   likhiswardrobe@gmail.com) shows it under Orders with stock reduced.
4. In Admin → Products, upload a product photo and change a price — the shop
   page must show the new photo/price immediately.
5. When test orders work: switch Razorpay to **live** keys in Vercel,
   add the live webhook, redeploy, place one small real order.

Regenerate seed files after catalog changes: `npm run seed:generate`
(edit tuples in `scripts/generate-seed.mjs`).

Product images: only 4 confident design images are mapped (LW001, LW002,
LW003, LW014 in `public/products/`). Other products show an elegant
placeholder with their code until real photos are uploaded in
Admin → Products (Manager's internal image blobs are not publicly usable).

## Customer login, admin & shipping

- **Customers must login to order**: Continue with Google (primary),
  mobile OTP (+91, 6-digit, resend timer), or email login link.
  Buy Now → login → back to checkout with product/size/qty kept.
  `/my-orders` shows only that customer's orders (database RLS);
  saved name/phone/address prefill checkout. The checkout API rejects
  unauthenticated order creation server-side.
- **Admin** `/admin`: Google or email login link; only
  **likhiswardrobe@gmail.com** (`ADMIN_EMAILS` / `admin_users`) passes —
  everyone else sees "Access denied". Add products with multiple image
  upload (preview, reorder, delete), size/colour/stock editor incl. custom
  sizes, MRP with auto sale = MRP − ₹100 helper (editable), parcel weight,
  next LW code auto-suggested, active/sold-out toggles. Changes reflect on
  the storefront immediately.
- **Shipping** is zone-wise from the DTDC tariff photo (by AIR, approx.,
  eff. 01-02-2023), 500g per item by default (per-product weight editable):
  Chennai ₹50 · Tamil Nadu ₹80 · South (KA/AP/TS/KL) ₹90 · Metro
  (Delhi/Mumbai/Kolkata/Ahmedabad) ₹150 · Rest of India ₹180 ·
  Jammu/Andaman ₹200 for 500g, with 250g/1kg/2kg/3kg slabs and per-kg
  beyond. Every rate is editable in Admin → Settings, with flat-rate
  override and free-shipping-above (OFF by default) options. Checkout
  shows shipping live after city/state; the server recomputes it.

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

Policy pages contain bracketed placeholders until real terms (dispatch /
delivery time, returns) are confirmed — no return/refund commitment is
invented. Shipping charges are the approx. DTDC zone rates above, editable
in Admin → Settings.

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
- RLS: public can read active catalog/settings/pages only; customers can
  read only their own profile/orders; order creation is server-only after
  login + payment verification. Admin APIs verify the Supabase session +
  allowlist (likhiswardrobe@gmail.com) on every request.
- Secrets live only in env vars; `.env*` (except `.env.example`) is gitignored.

> Note: 4 product photos (LW001, LW002, LW003, LW014) exist locally in public/products/ but could not be pushed through the GitHub connector (binary files unsupported). Upload them via Admin > Products once Supabase Storage is configured, or add them to the repo manually.
