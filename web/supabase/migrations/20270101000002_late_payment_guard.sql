-- Herde Clothing: late payment guard.
-- confirm_order_stock checks every line before it changes stock. It never
-- clamps stock to zero. mark_order_paid moves a pending or cancelled order to
-- paid in one step and flags the order when stock is short.

alter table public.orders
  add column if not exists needs_review boolean not null default false;

drop function if exists public.confirm_order_stock(uuid);

-- Drops stock for a paid order. Returns 'confirmed' when stock was dropped,
-- or 'short' when any line does not have enough stock. On 'short' no stock
-- changes and the holds are kept for the caller to clear.
create or replace function public.confirm_order_stock(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_stock integer;
begin
  -- Lock each size first, then check every line.
  for r in
    select variant_id, sum(qty)::integer as qty
    from public.order_items
    where order_id = p_order_id and variant_id is not null
    group by variant_id
    order by variant_id
  loop
    select stock into v_stock
    from public.product_variants
    where id = r.variant_id
    for update;

    if v_stock is null or v_stock < r.qty then
      return 'short';
    end if;
  end loop;

  for r in
    select variant_id, sum(qty)::integer as qty
    from public.order_items
    where order_id = p_order_id and variant_id is not null
    group by variant_id
    order by variant_id
  loop
    update public.product_variants
    set stock = stock - r.qty
    where id = r.variant_id;
  end loop;

  delete from public.stock_holds where order_id = p_order_id;
  return 'confirmed';
end;
$$;

revoke all on function public.confirm_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.confirm_order_stock(uuid) to service_role;

-- Moves a pending or cancelled order to paid. Returns:
--   'paid'         the order is paid and stock was dropped
--   'needs_review' the order is paid but stock is short (no stock changed)
--   'already_paid' the order was already paid or shipped
--   'missing'      no such order
create or replace function public.mark_order_paid(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_was_cancelled boolean;
  v_stock text;
begin
  select status into v_status
  from public.orders
  where id = p_order_id
  for update;

  if v_status is null then
    return 'missing';
  end if;

  if v_status not in ('pending_payment', 'cancelled') then
    return 'already_paid';
  end if;

  v_was_cancelled := v_status = 'cancelled';
  v_stock := public.confirm_order_stock(p_order_id);

  if v_stock = 'confirmed' then
    update public.orders
    set status = 'paid',
        needs_review = false,
        admin_note = case
          when v_was_cancelled then 'Paid after the hold expired. Stock was still available.'
          else admin_note
        end
    where id = p_order_id;
    return 'paid';
  end if;

  -- Stock is short. Keep the payment record, change no stock, and flag the order.
  delete from public.stock_holds where order_id = p_order_id;
  update public.orders
  set status = 'paid',
      needs_review = true,
      admin_note = 'Payment came in after the stock hold expired and stock is short. Restock or refund.'
  where id = p_order_id;
  return 'needs_review';
end;
$$;

revoke all on function public.mark_order_paid(uuid) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid) to service_role;
