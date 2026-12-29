-- Phase 2: customer login (Google + mobile OTP), profiles, own-orders RLS,
-- product weight + zone shipping settings, admin allowlist seed.
-- Run AFTER 0001_init.sql and seed.sql, in the same brand-new Supabase project.

alter table public.orders    add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.customers add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.products  add column if not exists weight_grams int not null default 500 check (weight_grams > 0);
create index if not exists idx_orders_user on public.orders(user_id, created_at desc);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text, full_name text not null default '', phone text not null default '',
  whatsapp text, address text not null default '', city text not null default '',
  state text not null default '', pin_code text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile read"   on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Customers can read ONLY their own orders / order items / customer rows.
drop policy if exists "own orders read" on public.orders;
create policy "own orders read" on public.orders for select using (auth.uid() = user_id);
drop policy if exists "own order items read" on public.order_items;
create policy "own order items read" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
drop policy if exists "own customer read" on public.customers;
create policy "own customer read" on public.customers for select using (auth.uid() = user_id);
-- Orders are still CREATED only by the server (service role) after login +
-- payment verification; no insert/update policies for customers.

-- Auto-create a profile row when a customer signs up (Google / phone / email).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
          coalesce(new.phone, ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Admin: only this email opens /admin (also set ADMIN_EMAILS env var).
insert into public.admin_users (email) values ('likhiswardrobe@gmail.com')
on conflict (email) do nothing;

-- Shipping defaults: zone-wise DTDC tariff approx. (by AIR, eff. 01-02-2023).
-- Admin can edit every rate in Admin -> Settings. Free shipping OFF by default.
insert into public.settings (key, value) values
  ('shipping_mode', 'zone'),
  ('shipping_default_weight_grams', '500'),
  ('shipping_zone_rates', '{"chennai":{"slabs":[40,50,60,100,130],"perKgBeyond":40},"tamilnadu":{"slabs":[60,80,100,130,160],"perKgBeyond":50},"south":{"slabs":[70,90,130,190,260],"perKgBeyond":80},"metro":{"slabs":[100,150,250,420,520],"perKgBeyond":170},"roi":{"slabs":[120,180,270,500,680],"perKgBeyond":190},"jammu":{"slabs":[140,200,300,520,700],"perKgBeyond":230}}')
on conflict (key) do nothing;
