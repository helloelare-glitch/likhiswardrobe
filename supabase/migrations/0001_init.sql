-- LikhisWardrobe schema. Run in a BRAND-NEW Supabase project (never ElAre's).
create extension if not exists pgcrypto;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique, sort_order int not null default 99,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, name text not null, slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  price_paise int not null check (price_paise > 0),            -- MRP
  discount_price_paise int check (discount_price_paise is null or (discount_price_paise > 0 and discount_price_paise < price_paise)),
  description text not null default '', fabric text not null default '',
  is_active boolean not null default true,
  is_new_arrival boolean not null default false,
  is_sale boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null, sort_order int not null default 0,
  unique (product_id, url)
);
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null, colour text not null default '',
  stock int not null default 0 check (stock >= 0),
  reserved int not null default 0 check (reserved >= 0),
  unique (product_id, size, colour)
);
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null, mobile text not null, whatsapp text,
  address text not null, city text not null, state text not null, pin_code text not null,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null, mobile text not null, whatsapp text,
  address text not null, city text not null, state text not null, pin_code text not null,
  subtotal_paise int not null, shipping_paise int not null, total_paise int not null,
  status text not null default 'Order Placed'
    check (status in ('Order Placed','Processing','Packed','Shipped','Delivered','Cancelled')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','refunded')),
  stock_state text not null default 'reserved'
    check (stock_state in ('reserved','confirmed','released','restored')),
  idempotency_key text not null unique,
  razorpay_order_id text unique,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_code text not null, product_name text not null,
  size text not null, colour text not null default '',
  quantity int not null check (quantity > 0), unit_price_paise int not null
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  razorpay_order_id text, razorpay_payment_id text unique,
  amount_paise int not null, status text not null default 'created',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.admin_users (
  email text primary key, created_at timestamptz not null default now()
);
create table public.settings (
  key text primary key, value text
);
create table public.site_pages (
  slug text primary key, title text not null, body text not null default '',
  updated_at timestamptz not null default now()
);
create index idx_products_category on public.products(category_id);
create index idx_products_active on public.products(is_active);
create index idx_variants_product on public.product_variants(product_id);
create index idx_orders_created on public.orders(created_at desc);
create index idx_orders_status on public.orders(status, payment_status);
create index idx_order_items_order on public.order_items(order_id);

-- Atomic stock functions (row-locked; prevent oversell / double decrement)
create or replace function public.reserve_stock(p_variant uuid, p_qty int) returns boolean
language plpgsql security definer as $$
declare v record;
begin
  select stock, reserved into v from public.product_variants where id = p_variant for update;
  if not found or v.stock - v.reserved < p_qty then return false; end if;
  update public.product_variants set reserved = reserved + p_qty where id = p_variant;
  return true;
end $$;
create or replace function public.confirm_stock(p_variant uuid, p_qty int) returns void
language plpgsql security definer as $$
begin
  update public.product_variants
  set stock = greatest(0, stock - p_qty), reserved = greatest(0, reserved - p_qty)
  where id = p_variant;
end $$;
create or replace function public.release_stock(p_variant uuid, p_qty int) returns void
language plpgsql security definer as $$
begin
  update public.product_variants set reserved = greatest(0, reserved - p_qty) where id = p_variant;
end $$;
create or replace function public.restore_stock(p_variant uuid, p_qty int) returns void
language plpgsql security definer as $$
begin
  update public.product_variants set stock = stock + p_qty where id = p_variant;
end $$;

-- Row Level Security: public reads catalog/settings/pages only.
-- All writes and all order/customer/payment access go through the server
-- (service-role key), which bypasses RLS. Admin UI calls server APIs only.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.admin_users enable row level security;
alter table public.settings enable row level security;
alter table public.site_pages enable row level security;

create policy "public read categories" on public.categories for select using (true);
create policy "public read active products" on public.products for select using (is_active = true);
create policy "public read images" on public.product_images for select using (true);
create policy "public read variants" on public.product_variants for select using (true);
create policy "public read settings" on public.settings for select using (true);
create policy "public read pages" on public.site_pages for select using (true);
-- No public policies on customers/orders/order_items/payments/admin_users:
-- deny-by-default for anon/authenticated; service role only.
