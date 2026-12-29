# LikhisWardrobe laptop setup checklist (about 15 minutes with Muse guiding)

Do these in order. Never paste passwords or secret keys into chat.

## 1. Supabase project
- [ ] supabase.com -> sign in with likhiswardrobe@gmail.com
- [ ] New project, name: likhiswardrobe, strong database password saved in your password manager
- [ ] Wait until the project finishes creating

## 2. Database (one paste)
- [ ] Supabase -> SQL Editor -> New query
- [ ] Paste the whole file supabase/setup-all.sql -> Run (creates tables, 52 products, login/shipping)
- [ ] Storage -> New bucket: product-images, Public bucket ON

## 3. Google login
- [ ] Supabase -> Authentication -> Providers -> Google: copy the callback URL shown
- [ ] Google Cloud Console -> create OAuth client (Web) using that callback URL
- [ ] Paste Google Client ID + Secret into Supabase Google provider -> Enable
- [ ] Supabase -> Authentication -> URL Configuration: Site URL https://likhiswardrobe.vercel.app, redirect URL https://likhiswardrobe.vercel.app/auth/callback

## 4. Keys into Vercel (Muse will guide / secure form)
- [ ] Supabase Project URL, anon key, service_role key
- [ ] Razorpay test Key ID + Secret (test mode first)
- [ ] WhatsApp number for the contact button

## 5. Test together
- [ ] Customer Google login -> Buy Now -> test payment -> order in My Orders + Admin
- [ ] Admin login with likhiswardrobe@gmail.com -> upload a product photo -> check storefront
- [ ] Then switch Razorpay to live keys after KYC

Mobile OTP login: needs a paid SMS provider in Supabase; enable later if wanted. Google login is free.
