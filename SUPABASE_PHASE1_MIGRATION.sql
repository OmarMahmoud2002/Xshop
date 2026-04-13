-- Phase 1 migration: categories + shipping seed + safe cleanup helpers
-- Run in Supabase SQL Editor

begin;

create extension if not exists pgcrypto;

-- =========================
-- Product categories
-- =========================
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  slug text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_product_categories_name_ar
  on public.product_categories (name_ar);

create unique index if not exists uq_product_categories_slug
  on public.product_categories (slug);

create index if not exists idx_product_categories_is_active
  on public.product_categories (is_active);

alter table public.product_categories enable row level security;

drop policy if exists "product_categories_public_read" on public.product_categories;
create policy "product_categories_public_read"
on public.product_categories
for select
using (is_active = true or public.is_admin());

drop policy if exists "product_categories_admin_write" on public.product_categories;
create policy "product_categories_admin_write"
on public.product_categories
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================
-- Orders safety (notes field)
-- =========================
alter table public.orders
  add column if not exists notes text;

-- =========================
-- Shipping governorates (Egypt 27)
-- =========================
create table if not exists public.shipping_governorates (
  id uuid primary key default gen_random_uuid(),
  governorate text not null,
  shipping_egp numeric(12,2) not null default 80 check (shipping_egp >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_shipping_governorates_name
  on public.shipping_governorates (governorate);

insert into public.shipping_governorates (governorate, shipping_egp, is_active)
values
  ('القاهرة', 80, true),
  ('الجيزة', 80, true),
  ('الإسكندرية', 90, true),
  ('الدقهلية', 90, true),
  ('البحر الأحمر', 110, true),
  ('البحيرة', 90, true),
  ('الفيوم', 90, true),
  ('الغربية', 90, true),
  ('الإسماعيلية', 95, true),
  ('المنوفية', 90, true),
  ('المنيا', 95, true),
  ('القليوبية', 85, true),
  ('الوادي الجديد', 120, true),
  ('السويس', 95, true),
  ('اسوان', 120, true),
  ('اسيوط', 105, true),
  ('بني سويف', 95, true),
  ('بورسعيد', 95, true),
  ('دمياط', 95, true),
  ('الشرقية', 90, true),
  ('جنوب سيناء', 120, true),
  ('كفر الشيخ', 95, true),
  ('مطروح', 120, true),
  ('الأقصر', 120, true),
  ('قنا', 110, true),
  ('شمال سيناء', 120, true),
  ('سوهاج', 105, true)
on conflict (governorate) do update
set
  shipping_egp = excluded.shipping_egp,
  is_active = excluded.is_active;

-- =========================
-- Optional cleanup for old fixed/test orders
-- IMPORTANT: Review the where clause before running in production.
-- =========================
-- delete from public.order_items oi
-- using public.orders o
-- where oi.order_id = o.id
--   and (
--     o.order_number ilike 'FIXED-%'
--     or o.order_number ilike 'TEST-%'
--     or o.customer_name ilike '%test%'
--   );
--
-- delete from public.orders o
-- where
--   o.order_number ilike 'FIXED-%'
--   or o.order_number ilike 'TEST-%'
--   or o.customer_name ilike '%test%';

commit;