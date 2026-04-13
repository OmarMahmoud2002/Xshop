-- Run this in Supabase SQL Editor to fix RLS recursion causing:
-- stack depth limit exceeded (code 54001)

begin;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = auth.uid()
      and ap.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Avoid recursive dependency in admin_profiles policy
alter table public.admin_profiles enable row level security;

drop policy if exists "admin_profiles_select_own" on public.admin_profiles;
create policy "admin_profiles_select_own"
on public.admin_profiles
for select
using (auth.uid() = id);

drop policy if exists "admin_profiles_admin_manage" on public.admin_profiles;
create policy "admin_profiles_admin_manage"
on public.admin_profiles
for all
using (auth.uid() = id)
with check (auth.uid() = id);

-- Ensure orders guest insert remains allowed
alter table public.orders enable row level security;
alter table public.orders no force row level security;
grant usage on schema public to anon, authenticated;
grant select, insert on public.orders to anon, authenticated;
drop policy if exists "orders_admin_write" on public.orders;
drop policy if exists "orders_public_read" on public.orders;
drop policy if exists "orders_guest_insert" on public.orders;
create policy "orders_guest_insert"
on public.orders
for insert
to anon, authenticated
with check (true);

drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read"
on public.orders
for select
to authenticated
using (public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete"
on public.orders
for delete
to authenticated
using (public.is_admin());

-- Ensure order items guest insert remains allowed
alter table public.order_items enable row level security;
alter table public.order_items no force row level security;
grant select, insert on public.order_items to anon, authenticated;
drop policy if exists "order_items_admin_write" on public.order_items;
drop policy if exists "order_items_guest_insert" on public.order_items;
create policy "order_items_guest_insert"
on public.order_items
for insert
to anon, authenticated
with check (true);

drop policy if exists "order_items_admin_read" on public.order_items;
create policy "order_items_admin_read"
on public.order_items
for select
to authenticated
using (public.is_admin());

drop policy if exists "order_items_admin_update" on public.order_items;
create policy "order_items_admin_update"
on public.order_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "order_items_admin_delete" on public.order_items;
create policy "order_items_admin_delete"
on public.order_items
for delete
to authenticated
using (public.is_admin());

commit;
