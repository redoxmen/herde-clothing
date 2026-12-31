-- Table and sequence privileges for the Data API roles.
-- Row level security (in the first migration) decides which rows each role can see or change.

-- service_role (server only): full access for the admin panel and order handling.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- Visitor (anon): read the catalog, active coupons, and shop settings only.
grant select on public.collections, public.products, public.product_collections,
  public.product_images, public.product_variants, public.coupons, public.settings
  to anon;

-- Signed-in customer (authenticated): read the catalog, shop settings, own profile,
-- own addresses, own orders, own payments, and own wishlist.
grant select on public.collections, public.products, public.product_collections,
  public.product_images, public.product_variants, public.coupons, public.settings
  to authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

grant select, insert, update, delete on public.addresses, public.wishlists to authenticated;

grant select on public.orders, public.order_items, public.payments, public.payment_events
  to authenticated;

-- Admin writes on catalog tables. The RLS "admin write" rules limit these to admins.
grant insert, update, delete on public.collections, public.products, public.product_collections,
  public.product_images, public.product_variants, public.coupons, public.settings
  to authenticated;
