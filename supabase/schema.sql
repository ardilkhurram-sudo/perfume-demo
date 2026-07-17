-- ============================================================
-- Ardil's Scents — Supabase schema
-- Run this once in Supabase SQL Editor (Project -> SQL Editor -> New query)
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- ADMIN USERS
-- A row here marks a Supabase Auth user as an admin.
-- Create the auth user first (Authentication -> Users -> Add user),
-- then insert their id here.
-- ------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- CATEGORIES
-- ------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- PRODUCTS
-- ------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  notes_top text default '',
  notes_heart text default '',
  notes_base text default '',
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer,
  size_ml integer not null default 50,
  stock integer not null default 0 check (stock >= 0),
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  images text[] default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_idx on public.products(is_active);

-- ------------------------------------------------------------
-- ORDERS
-- ------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  shipping_address text not null,
  shipping_city text not null,
  shipping_notes text,
  status text not null default 'pending' check (status in ('pending','processing','shipped','delivered','cancelled')),
  total_cents integer not null check (total_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items(order_id);

-- ------------------------------------------------------------
-- updated_at triggers
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Helper: is the current user an admin?
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$ language sql stable security definer;

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admins enable row level security;

-- Public (storefront) can read categories and active products
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);

drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products
  for select using (is_active = true or public.is_admin());

-- Admins can fully manage categories & products
drop policy if exists "admin manage categories" on public.categories;
create policy "admin manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders: anyone can INSERT (guest checkout), only admins can read/update/delete
drop policy if exists "anyone can place order" on public.orders;
create policy "anyone can place order" on public.orders
  for insert with check (true);

drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders
  for select using (public.is_admin());

drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders
  for update using (public.is_admin());

drop policy if exists "admin delete orders" on public.orders;
create policy "admin delete orders" on public.orders
  for delete using (public.is_admin());

-- Order items: anyone can insert with their order, only admins can read
drop policy if exists "anyone can insert order items" on public.order_items;
create policy "anyone can insert order items" on public.order_items
  for insert with check (true);

drop policy if exists "admin read order items" on public.order_items;
create policy "admin read order items" on public.order_items
  for select using (public.is_admin());

-- admins table: only admins can read it (bootstrap the first row via SQL editor / service role)
drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins
  for select using (public.is_admin());

-- ------------------------------------------------------------
-- STORAGE: bucket for product images
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());

-- ------------------------------------------------------------
-- SEED DATA (sample categories + products) — safe to remove
-- ------------------------------------------------------------
insert into public.categories (name, slug) values
  ('Oud & Amber', 'oud-amber'),
  ('Floral', 'floral'),
  ('Fresh & Citrus', 'fresh-citrus')
on conflict (slug) do nothing;

insert into public.products (name, slug, description, notes_top, notes_heart, notes_base, price_cents, size_ml, stock, category_id, is_featured, image_url)
select
  'Midnight Oud', 'midnight-oud',
  'A smoky, resinous oud built around a heart of dark rose and warmed with amber.',
  'Saffron, Bergamot', 'Rose, Oud', 'Amber, Sandalwood, Musk',
  8900, 50, 24, c.id, true, null
from public.categories c where c.slug = 'oud-amber'
on conflict (slug) do nothing;

insert into public.products (name, slug, description, notes_top, notes_heart, notes_base, price_cents, size_ml, stock, category_id, is_featured, image_url)
select
  'Jasmine Veil', 'jasmine-veil',
  'A luminous white-floral built on jasmine sambac, softened with a whisper of vanilla.',
  'Pear, Pink Pepper', 'Jasmine Sambac, Tuberose', 'Vanilla, White Musk',
  7500, 50, 30, c.id, true, null
from public.categories c where c.slug = 'floral'
on conflict (slug) do nothing;

insert into public.products (name, slug, description, notes_top, notes_heart, notes_base, price_cents, size_ml, stock, category_id, is_featured, image_url)
select
  'Citron Bloom', 'citron-bloom',
  'A crisp, sun-bright citrus with a green tea heart for effortless everyday wear.',
  'Sicilian Lemon, Bergamot', 'Green Tea, Neroli', 'Cedarwood, Musk',
  6500, 50, 40, c.id, false, null
from public.categories c where c.slug = 'fresh-citrus'
on conflict (slug) do nothing;

-- ============================================================
-- To make yourself an admin after creating your login user:
--   1. Authentication -> Users -> Add user (email + password)
--   2. Copy the new user's UUID
--   3. Run:  insert into public.admins (user_id) values ('paste-uuid-here');
-- ============================================================
