# SUPABASE SETUP - React + Supabase MVP

هذا الدليل مخصص لإعداد المشروع بسرعة وبشكل آمن لمتجر RTL بنظام Guest Checkout + Admin Auth.

## 1) Create Supabase Project

1. ادخل على Supabase dashboard.
2. Create new project.
3. اختر region قريب من جمهورك (يفضل Europe/Middle East إن متاح).
4. احفظ Database password في مكان آمن.
5. بعد الإنشاء انتظر حتى تصبح الحالة جاهزة.

---

## 2) Get Project API Keys (for .env)

من Project Settings -> API:
- Project URL -> `VITE_SUPABASE_URL`
- Project API Keys -> `anon public` -> `VITE_SUPABASE_ANON_KEY`

مهم:
- لا تضع `service_role` في React frontend.
- `service_role` فقط للسيرفر أو Edge Functions.

---

## 3) Run Database Schema SQL (copy/paste)

افتح SQL Editor في Supabase والصق السكربت التالي بالكامل:

```sql
-- Optional extensions
create extension if not exists pgcrypto;

-- =========================
-- Admin Profiles (Auth Mapping)
-- =========================
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- =========================
-- Products
-- =========================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  description_ar text,
  category text,
  material text,
  price_egp numeric(12,2) not null check (price_egp >= 0),
  sale_price_egp numeric(12,2) check (sale_price_egp >= 0),
  sku text unique,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_published on public.products(is_published);
create index if not exists idx_products_featured on public.products(is_featured);
create index if not exists idx_products_category on public.products(category);

-- =========================
-- Product Images
-- =========================
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_path text not null,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product_id on public.product_images(product_id);

-- =========================
-- Orders
-- =========================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  whatsapp_number text not null,
  address_line text not null,
  governorate text not null,
  notes text,
  subtotal_egp numeric(12,2) not null check (subtotal_egp >= 0),
  shipping_egp numeric(12,2) not null default 0 check (shipping_egp >= 0),
  total_egp numeric(12,2) not null check (total_egp >= 0),
  status text not null default 'pending' check (status in ('pending','contacted','shipped','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- =========================
-- Order Items
-- =========================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_egp numeric(12,2) not null check (unit_price_egp >= 0),
  quantity integer not null check (quantity > 0),
  line_total_egp numeric(12,2) not null check (line_total_egp >= 0),
  size text,
  color text
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- =========================
-- Updated-at triggers
-- =========================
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

-- =========================
-- RLS
-- =========================
alter table public.admin_profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Helper: is current user admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = auth.uid()
      and ap.role = 'admin'
  );
$$;

-- admin_profiles policies
create policy if not exists "admin_profiles_select_own"
on public.admin_profiles
for select
using (auth.uid() = id);

create policy if not exists "admin_profiles_admin_manage"
on public.admin_profiles
for all
using (public.is_admin())
with check (public.is_admin());

-- products policies
create policy if not exists "products_public_read_published"
on public.products
for select
using (is_published = true or public.is_admin());

create policy if not exists "products_admin_write"
on public.products
for all
using (public.is_admin())
with check (public.is_admin());

-- product_images policies
create policy if not exists "product_images_public_read"
on public.product_images
for select
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (p.is_published = true or public.is_admin())
  )
);

create policy if not exists "product_images_admin_write"
on public.product_images
for all
using (public.is_admin())
with check (public.is_admin());

-- orders policies
-- Guest can insert orders only (anonymous checkout)
create policy if not exists "orders_guest_insert"
on public.orders
for insert
to anon, authenticated
with check (true);

-- Admin can read/update/delete orders
create policy if not exists "orders_admin_read"
on public.orders
for select
using (public.is_admin());

create policy if not exists "orders_admin_update"
on public.orders
for update
using (public.is_admin())
with check (public.is_admin());

create policy if not exists "orders_admin_delete"
on public.orders
for delete
using (public.is_admin());

-- order_items policies
-- Guest can insert order items only (paired with order insert)
create policy if not exists "order_items_guest_insert"
on public.order_items
for insert
to anon, authenticated
with check (true);

-- Admin can read/update/delete order items
create policy if not exists "order_items_admin_read"
on public.order_items
for select
using (public.is_admin());

create policy if not exists "order_items_admin_update"
on public.order_items
for update
using (public.is_admin())
with check (public.is_admin());

create policy if not exists "order_items_admin_delete"
on public.order_items
for delete
using (public.is_admin());
```

---

## 4) Storage Setup for Product Images

1. اذهب إلى Storage -> Create bucket.
2. Bucket name: `product-images`
3. Privacy:
   - MVP أسهل: Public bucket (direct URL rendering).
   - أكثر أمانًا لاحقًا: Private + signed URLs.

Policy for admin uploads (لو bucket خاص):
- اسمح فقط للمستخدم admin برفع/تعديل/حذف الملفات.
- اسمح public read لو الصور عامة.

Recommended file path pattern:
- `products/{product_id}/{timestamp}-{filename}.jpg`

---

## 5) Auth Setup (Admin only)

## 5.1 Enable Email Auth

1. Authentication -> Providers -> Email.
2. Enable Email provider.
3. Disable social providers في MVP (اختياري).

## 5.2 Create first admin user

1. Authentication -> Users -> Add user.
2. أدخل email + password للأدمن.
3. انسخ `user_id`.
4. SQL Editor:

```sql
insert into public.admin_profiles (id, full_name, role)
values ('<AUTH_USER_UUID>', 'Store Admin', 'admin')
on conflict (id) do update
set full_name = excluded.full_name,
    role = excluded.role;
```

## 5.3 Protect admin routes in app

- Frontend route guard يتحقق من:
  - وجود session من Supabase Auth.
  - وجود صف في `admin_profiles` لنفس `auth.uid()`.

---

## 6) Environment Values You Must Copy to .env

Required for frontend:
- `VITE_SUPABASE_URL`: من Project Settings -> API -> Project URL
- `VITE_SUPABASE_ANON_KEY`: من Project Settings -> API -> anon public key

Likely needed for app behavior:
- `VITE_WHATSAPP_NUMBER`: رقم واتساب الرسمي بصيغة دولية بدون + (مثال 201001234567)
- `VITE_ORDER_PREFIX`: بادئة رقم الطلب (مثال LN)
- `VITE_DEFAULT_SHIPPING_EGP`: قيمة شحن افتراضية للـMVP

Server-only (optional for later):
- `SUPABASE_SERVICE_ROLE_KEY`: لا يوضع في frontend أبدًا

---

## 7) Quick Verification Checklist

- products select يعمل كمستخدم anonymous.
- إنشاء order + order_items يعمل بدون login.
- admin login يعمل.
- غير الأدمن لا يستطيع update/delete products أو orders.
- upload image يعمل من صفحة الأدمن.

---

## 8) Security Notes for MVP

- سياسة `orders_guest_insert` مفتوحة للـanon حسب متطلبات Guest checkout.
- يفضل إضافة anti-spam لاحقًا:
  - rate limiting via Edge Function
  - basic bot/honeypot field
  - optional captcha
