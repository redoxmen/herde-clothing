-- Herde Clothing: stock holds, atomic stock changes, guest order fields,
-- returns, return items, and the activity log.

-- ---------------------------------------------------------------- orders for guests

alter table public.orders
  add column if not exists guest_email text,
  add column if not exists guest_phone text;

-- ---------------------------------------------------------------- stock holds

create table if not exists public.stock_holds (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  qty integer not null check (qty > 0),
  expires_at timestamptz not null default (now() + interval '15 minutes'),
  created_at timestamptz not null default now()
);

create index if not exists stock_holds_variant_idx on public.stock_holds (variant_id);
create index if not exists stock_holds_order_idx on public.stock_holds (order_id);
create index if not exists stock_holds_expires_idx on public.stock_holds (expires_at);

alter table public.stock_holds enable row level security;
revoke all on public.stock_holds from anon, authenticated;

-- Holds stock for one size of one order. Returns false when the size is taken.
-- The row lock on the variant keeps two buyers from holding the last dress.
create or replace function public.hold_stock(
  p_variant_id uuid,
  p_order_id uuid,
  p_qty integer,
  p_minutes integer default 15
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stock integer;
  v_held integer;
begin
  if p_qty is null or p_qty <= 0 or p_minutes is null or p_minutes <= 0 then
    return false;
  end if;

  select stock into v_stock
  from public.product_variants
  where id = p_variant_id
  for update;

  if v_stock is null then
    return false;
  end if;

  delete from public.stock_holds
  where variant_id = p_variant_id and expires_at <= now();

  select coalesce(sum(qty), 0) into v_held
  from public.stock_holds
  where variant_id = p_variant_id;

  -- This order already holds the size: extend the hold.
  if exists (
    select 1 from public.stock_holds
    where variant_id = p_variant_id and order_id = p_order_id
  ) then
    if v_stock - v_held < 0 then
      return false;
    end if;
    update public.stock_holds
    set expires_at = now() + make_interval(mins => p_minutes)
    where variant_id = p_variant_id and order_id = p_order_id;
    return true;
  end if;

  if v_stock - v_held < p_qty then
    return false;
  end if;

  insert into public.stock_holds (variant_id, order_id, qty, expires_at)
  values (p_variant_id, p_order_id, p_qty, now() + make_interval(mins => p_minutes));

  return true;
end;
$$;

revoke all on function public.hold_stock(uuid, uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.hold_stock(uuid, uuid, integer, integer) to service_role;

-- Turns holds into a real stock drop after payment. Runs once per order.
create or replace function public.confirm_order_stock(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select variant_id, sum(qty)::integer as qty
    from public.order_items
    where order_id = p_order_id and variant_id is not null
    group by variant_id
  loop
    update public.product_variants
    set stock = greatest(stock - r.qty, 0)
    where id = r.variant_id;
  end loop;

  delete from public.stock_holds where order_id = p_order_id;
end;
$$;

revoke all on function public.confirm_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.confirm_order_stock(uuid) to service_role;

-- Cancels an unpaid order after its holds have expired. Returns false when
-- the order is not pending or a hold is still active.
create or replace function public.cancel_unpaid_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.stock_holds
    where order_id = p_order_id and expires_at > now()
  ) then
    return false;
  end if;

  update public.orders
  set status = 'cancelled',
      admin_note = coalesce(admin_note, 'Payment was not completed in time.')
  where id = p_order_id and status = 'pending_payment';

  if not found then
    return false;
  end if;

  delete from public.stock_holds where order_id = p_order_id;
  return true;
end;
$$;

revoke all on function public.cancel_unpaid_order(uuid) from public, anon, authenticated;
grant execute on function public.cancel_unpaid_order(uuid) to service_role;

-- ---------------------------------------------------------------- returns

create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'rejected', 'received', 'refunded')),
  reason text,
  photo_path text,
  refund_amount integer check (refund_amount is null or refund_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists returns_order_id_idx on public.returns (order_id);

create trigger returns_updated_at
before update on public.returns
for each row execute function public.set_updated_at();

create table if not exists public.return_items (
  id uuid primary key default gen_random_uuid(),
  return_id uuid not null references public.returns(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  qty integer not null check (qty > 0),
  unique (return_id, order_item_id)
);

-- ---------------------------------------------------------------- activity log

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_log_created_idx on public.activity_log (created_at desc);

-- ---------------------------------------------------------------- access rules

alter table public.returns enable row level security;
alter table public.return_items enable row level security;
alter table public.activity_log enable row level security;

create policy "returns: read own or admin"
on public.returns for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  )
);

create policy "return_items: read own or admin"
on public.return_items for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.returns r
    join public.orders o on o.id = r.order_id
    where r.id = return_id and o.user_id = (select auth.uid())
  )
);

create policy "activity_log: admin read"
on public.activity_log for select to authenticated
using (public.is_admin());

grant select on public.returns, public.return_items, public.activity_log to authenticated;
revoke insert, update, delete on public.returns, public.return_items, public.activity_log
  from anon, authenticated;
revoke all on public.activity_log from anon;
