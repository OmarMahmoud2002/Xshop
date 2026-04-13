-- Hard reset for policies on orders and order_items
-- Use this if guest inserts still fail with 401 RLS errors.

begin;

-- Ensure schema/table grants
grant usage on schema public to anon, authenticated;
grant select, insert on table public.orders to anon, authenticated;
grant select, insert on table public.order_items to anon, authenticated;

alter table public.orders enable row level security;
alter table public.orders no force row level security;

alter table public.order_items enable row level security;
alter table public.order_items no force row level security;

-- Drop ALL existing policies on orders
DO $$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'orders'
  LOOP
    EXECUTE format('drop policy if exists %I on public.orders', p.policyname);
  END LOOP;
END $$;

-- Drop ALL existing policies on order_items
DO $$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_items'
  LOOP
    EXECUTE format('drop policy if exists %I on public.order_items', p.policyname);
  END LOOP;
END $$;

-- Re-create clean orders policies
create policy orders_guest_insert
on public.orders
for insert
to anon, authenticated
with check (true);

create policy orders_admin_read
on public.orders
for select
to authenticated
using (public.is_admin());

create policy orders_admin_update
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy orders_admin_delete
on public.orders
for delete
to authenticated
using (public.is_admin());

-- Re-create clean order_items policies
create policy order_items_guest_insert
on public.order_items
for insert
to anon, authenticated
with check (true);

create policy order_items_admin_read
on public.order_items
for select
to authenticated
using (public.is_admin());

create policy order_items_admin_update
on public.order_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy order_items_admin_delete
on public.order_items
for delete
to authenticated
using (public.is_admin());

commit;
