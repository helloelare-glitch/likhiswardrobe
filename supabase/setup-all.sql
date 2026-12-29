-- LikhisWardrobe ONE-PASTE SETUP: run this whole file once in Supabase SQL Editor (new project only).
-- Part 1/3: schema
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

-- Part 2/3: 52-product catalog seed
-- LikhisWardrobe seed: real catalog verified 29 Dec 2026 (52 products). MRP = Manager price + Rs.200, sale = MRP - Rs.100 (29 Dec 2026 pricing rule).
insert into public.categories (name, slug, sort_order) values
  ('Short tops','short-tops',1),
  ('Single piece','single-piece',2),
  ('2 piece','2-piece',3),
  ('3 piece','3-piece',4)
on conflict (slug) do update set name=excluded.name, sort_order=excluded.sort_order;

insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW001','Green and white lotus design','green-and-white-lotus-design-lw001',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW001.jpg',0 from public.products where code='LW001' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW002','Jumka design','jumka-design-lw002',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW002.jpg',0 from public.products where code='LW002' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW003','Elephant and umbrella design','elephant-and-umbrella-design-lw003',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW003.jpg',0 from public.products where code='LW003' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW004','Corset dancing doll design','corset-dancing-doll-design-lw004',id,54900,44900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW005','Blue collar','blue-collar-lw005',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW006','Black back thread design','black-back-thread-design-lw006',id,64900,54900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW007','Corset grey flowers','corset-grey-flowers-lw007',id,64900,54900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW008','Black and red shorttop','black-and-red-shorttop-lw008',id,57900,47900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW009','White floral sleevles','white-floral-sleevles-lw009',id,57900,47900,'Sleeves seperate',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW010','Alia cut red','alia-cut-red-lw010',id,69900,59900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW011','Peplum dark blue','peplum-dark-blue-lw011',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW012','Peplumn marron','peplumn-marron-lw012',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW013','Mustard yellow floral Corset','mustard-yellow-floral-corset-lw013',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW014','Coffee peplum top','coffee-peplum-top-lw014',id,46900,36900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW014.jpg',0 from public.products where code='LW014' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW015','Mustard orange','mustard-orange-lw015',id,59900,49900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW016','Grey single piece','grey-single-piece-lw016',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW017','Maroon single piece','maroon-single-piece-lw017',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW018','Orange single piece','orange-single-piece-lw018',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW019','Dark Blue single piece set','dark-blue-single-piece-set-lw019',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW020','Purple kurti','purple-kurti-lw020',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW021','Green single piece','green-single-piece-lw021',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW022','Dark red single','dark-red-single-lw022',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW023','Blue floral','blue-floral-lw023',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW024','Festive black','festive-black-lw024',id,59900,49900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW025','Green vatican','green-vatican-lw025',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW026','Pink 2 piece','pink-2-piece-lw026',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW027','Rose 2 piece','rose-2-piece-lw027',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW028','Half white 2 piece','half-white-2-piece-lw028',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW029','White and blue','white-and-blue-lw029',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW030','Greeen cotton 2 piece','greeen-cotton-2-piece-lw030',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW031','Heavy rayon navy blue','heavy-rayon-navy-blue-lw031',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW032','Dark red','dark-red-lw032',id,74900,64900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW033','Black collar 2 piece','black-collar-2-piece-lw033',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW034','Light red 2 piece','light-red-2-piece-lw034',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW035','Dark blue rayon','dark-blue-rayon-lw035',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',2 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW036','Coffee colour rayon','coffee-colour-rayon-lw036',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW037','Green vatican 2 piece','green-vatican-2-piece-lw037',id,74900,64900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW038','Vatican dress','vatican-dress-lw038',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW039','Collar 2 piece set','collar-2-piece-set-lw039',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW040','White floral','white-floral-lw040',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW041','Vatican maroon','vatican-maroon-lw041',id,89900,79900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW042','Half white floral','half-white-floral-lw042',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW043','Khadi cotton','khadi-cotton-lw043',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW044','Raw silk maroon','raw-silk-maroon-lw044',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW045','Dhabu cotton red','dhabu-cotton-red-lw045',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW046','Raw silk blue','raw-silk-blue-lw046',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW047','Mulcotton 3 piece','mulcotton-3-piece-lw047',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW048','Floral orange','floral-orange-lw048',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW049','Khadi cotton 3 piece set','khadi-cotton-3-piece-set-lw049',id,114900,104900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',2 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW050','Silk green 3 piece set','silk-green-3-piece-set-lw050',id,99900,89900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW051','Mustard green dark 3 piece','mustard-green-dark-3-piece-lw051',id,79900,69900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW052','Maxi dress','maxi-dress-lw052',id,89900,79900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;

insert into public.settings (key,value) values ('shipping_charge_paise',null),('whatsapp_number',null),('announcement',null) on conflict (key) do nothing;

-- Part 3/3: login, profiles, shipping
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
