// Step 1 check: the 8 seed dresses, 3 collections, sizes, and photos read from the database.
// Run from web/:  npm run db:check   (reads web/.env.local)

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in web/.env.local first.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const { data: collections, error: collectionsError } = await supabase
  .from("collections")
  .select("slug, title, image_path, is_active")
  .order("position");
if (collectionsError) {
  console.error("Collections read failed:", collectionsError.message);
  process.exit(1);
}

const { data: products, error: productsError } = await supabase
  .from("products")
  .select(
    "slug, name, price, is_active, is_new, product_images(storage_path, position), product_variants(size_label, stock, position), product_collections(collections(slug))",
  )
  .order("created_at");
if (productsError) {
  console.error("Products read failed:", productsError.message);
  process.exit(1);
}

let ok = collections.length === 3 && products.length === 8;

console.log(`collections: ${collections.length}`);
for (const c of collections) {
  console.log(`  ${c.slug} — ${c.title} — cover ${c.image_path ?? "none"}`);
}

console.log(`products: ${products.length}`);
for (const p of products) {
  const images = p.product_images ?? [];
  const sizes = p.product_variants ?? [];
  const cols = (p.product_collections ?? [])
    .map((row) => row.collections?.slug)
    .filter(Boolean)
    .join(", ");
  if (images.length !== 1 || sizes.length !== 4) ok = false;
  console.log(`  ${p.slug} — ₹${p.price} — photos ${images.length}, sizes ${sizes.length}, in: ${cols}`);
}

// Read one photo through its public URL, as the shop will.
const firstPath = products?.[0]?.product_images?.[0]?.storage_path;
if (firstPath) {
  const photoUrl = `${url}/storage/v1/object/public/products/${firstPath}`;
  const res = await fetch(photoUrl, { method: "HEAD" });
  console.log(`photo ${firstPath}: HTTP ${res.status}`);
  if (!res.ok) ok = false;
} else {
  ok = false;
}

// A visitor without a session must read active products (public read rule).
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (anonKey) {
  const anon = createClient(url, anonKey, { auth: { persistSession: false } });
  const { data: publicRows, error: publicError } = await anon.from("products").select("slug");
  const publicOk = !publicError && publicRows?.length === 8;
  console.log(`public (anon) read of active products: ${publicOk ? "8 rows" : "FAILED"}`);
  if (!publicOk) ok = false;

  const { data: privateRows, error: privateError } = await anon.from("orders").select("id");
  const blocked = Boolean(privateError) || (privateRows?.length ?? 0) === 0;
  console.log(`public (anon) read of orders: ${blocked ? "blocked (good)" : "FAILED: rows returned"}`);
  if (!blocked) ok = false;
}

console.log(ok ? "OK: seed data reads from the database." : "FAILED: seed data is incomplete.");
process.exit(ok ? 0 : 1);
