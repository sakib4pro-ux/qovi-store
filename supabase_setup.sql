-- QOVI BD database setup
-- Run this entire script in Supabase > SQL Editor > New query.
-- Then follow README.md to create your admin user and add their UUID.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Other',
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2),
  description text not null default '',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  image_url text not null default '',
  featured boolean not null default false,
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Admin can verify their own membership; only project owner inserts admin IDs via SQL editor.
drop policy if exists "Admin can read own membership" on public.admin_users;
create policy "Admin can read own membership" on public.admin_users
for select to authenticated using (user_id = auth.uid());

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products
for select to anon, authenticated using (active = true or exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
));

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
for all to authenticated using (exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
)) with check (exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
));

drop policy if exists "Customers can create orders" on public.orders;
create policy "Customers can create orders" on public.orders
for insert to anon, authenticated with check (true);

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders
for select to authenticated using (exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
));

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
for update to authenticated using (exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
)) with check (exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
));

-- Create a PUBLIC bucket for product photos.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
for select to public using (bucket_id = 'product-images');

drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects
for insert to authenticated with check (
  bucket_id = 'product-images' and exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects
for update to authenticated using (
  bucket_id = 'product-images' and exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  )
) with check (
  bucket_id = 'product-images' and exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
for delete to authenticated using (
  bucket_id = 'product-images' and exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  )
);
