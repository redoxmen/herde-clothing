-- Herde Clothing: tables, access rules (RLS), triggers, and the photo bucket.
-- Money is stored as whole rupees (integer).

-- ---------------------------------------------------------------- helpers

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- profiles

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- True when the signed-in user has the admin role. Used by RLS policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- One profile row for each new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- addresses

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index addresses_user_id_idx on public.addresses (user_id);

-- ---------------------------------------------------------------- catalog

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  image_path text,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  price integer not null check (price >= 0),
  compare_price integer check (compare_price is null or compare_price >= 0),
  is_active boolean not null default true,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create table public.product_collections (
  product_id uuid not null references public.products(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt text,
  position integer not null default 0
);

create index product_images_product_id_idx on public.product_images (product_id);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_label text not null,
  stock integer not null default 0 check (stock >= 0),
  position integer not null default 0,
  unique (product_id, size_label)
);

create index product_variants_product_id_idx on public.product_variants (product_id);

-- ---------------------------------------------------------------- orders

create sequence public.order_no_seq start 1;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique
    default ('HRD-' || lpad(nextval('public.order_no_seq')::text, 4, '0')),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'packed', 'shipped', 'delivered', 'cancelled')),
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  discount integer not null default 0 check (discount >= 0),
  total integer not null check (total >= 0),
  coupon_code text,
  ship_name text not null,
  ship_phone text not null,
  ship_line1 text not null,
  ship_line2 text,
  ship_city text not null,
  ship_state text not null,
  ship_pincode text not null,
  tracking_no text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);

create trigger orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  name text not null,
  size_label text not null,
  unit_price integer not null check (unit_price >= 0),
  qty integer not null check (qty > 0),
  image_path text
);

create index order_items_order_id_idx on public.order_items (order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  razorpay_order_id text,
  razorpay_payment_id text,
  amount integer not null check (amount >= 0),
  status text not null default 'created'
    check (status in ('created', 'captured', 'failed', 'refunded')),
  method text,
  created_at timestamptz not null default now()
);

create index payments_order_id_idx on public.payments (order_id);

create table public.payment_events (
  event_id text primary key,
  type text,
  order_id uuid references public.orders(id) on delete set null,
  received_at timestamptz not null default now(),
  payload jsonb
);

-- ---------------------------------------------------------------- wishlist

create table public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------- coupons and settings

create table public.coupons (
  code text primary key,
  kind text not null check (kind in ('percent', 'fixed')),
  value integer not null check (value > 0),
  min_subtotal integer not null default 0 check (min_subtotal >= 0),
  expires_at timestamptz,
  max_uses integer check (max_uses is null or max_uses > 0),
  used integer not null default 0 check (used >= 0),
  is_active boolean not null default true
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger settings_updated_at
before update on public.settings
for each row execute function public.set_updated_at();

-- ================================================================ access rules (RLS)

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_collections enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.wishlists enable row level security;
alter table public.coupons enable row level security;
alter table public.settings enable row level security;

-- profiles: read own row or all rows as admin. Update own name and phone only;
-- the role column can change only through the server (service role).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy "profiles: read own or admin"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "profiles: update own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- addresses: each customer sees and changes only their own. Admin reads all.
create policy "addresses: read own or admin"
on public.addresses for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "addresses: insert own"
on public.addresses for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "addresses: update own"
on public.addresses for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "addresses: delete own"
on public.addresses for delete to authenticated
using (user_id = (select auth.uid()));

-- catalog: anyone reads active items. Only admin writes.
create policy "collections: public read active"
on public.collections for select to anon, authenticated
using (is_active);

create policy "collections: admin write"
on public.collections for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "products: public read active"
on public.products for select to anon, authenticated
using (is_active);

create policy "products: admin write"
on public.products for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "product_collections: public read"
on public.product_collections for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "product_collections: admin write"
on public.product_collections for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "product_images: public read"
on public.product_images for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "product_images: admin write"
on public.product_images for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "product_variants: public read"
on public.product_variants for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "product_variants: admin write"
on public.product_variants for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- orders: customers read their own. All writes go through the server only.
create policy "orders: read own or admin"
on public.orders for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "order_items: read own order"
on public.order_items for select to authenticated
using (exists (
  select 1 from public.orders o
  where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_admin())
));

create policy "payments: read own order"
on public.payments for select to authenticated
using (exists (
  select 1 from public.orders o
  where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_admin())
));

create policy "payment_events: admin read"
on public.payment_events for select to authenticated
using (public.is_admin());

revoke insert, update, delete on public.orders, public.order_items, public.payments, public.payment_events
  from anon, authenticated;
revoke all on public.payment_events from anon;

-- wishlists: each customer keeps their own.
create policy "wishlists: read own"
on public.wishlists for select to authenticated
using (user_id = (select auth.uid()));

create policy "wishlists: insert own"
on public.wishlists for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "wishlists: delete own"
on public.wishlists for delete to authenticated
using (user_id = (select auth.uid()));

-- coupons and settings: public read, admin write.
create policy "coupons: public read active"
on public.coupons for select to anon, authenticated
using (is_active);

create policy "coupons: admin write"
on public.coupons for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "settings: public read"
on public.settings for select to anon, authenticated
using (true);

create policy "settings: admin write"
on public.settings for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ================================================================ photo bucket

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do update set public = true;

create policy "products bucket: public read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'products');

create policy "products bucket: admin insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_admin());

create policy "products bucket: admin update"
on storage.objects for update to authenticated
using (bucket_id = 'products' and public.is_admin())
with check (bucket_id = 'products' and public.is_admin());

create policy "products bucket: admin delete"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and public.is_admin());
