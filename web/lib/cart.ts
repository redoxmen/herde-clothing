import { cookies } from "next/headers";

export type BagItem = {
  slug: string;
  name: string;
  size: string;
  price: number;
  qty: number;
};

const KEY = "herde-bag";

export async function readBag(): Promise<BagItem[]> {
  const store = await cookies();
  const raw = store.get(KEY)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BagItem[]) : [];
  } catch {
    return [];
  }
}

export async function writeBag(items: BagItem[]) {
  const store = await cookies();
  store.set(KEY, JSON.stringify(items), {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function addToBagCookie(slug: string, size: string, qty = 1) {
  const supabase = (await import("@/lib/supabase/server")).createClient;
  const client = await supabase();
  const { data: product } = await client.from("products").select("slug, name, price").eq("slug", slug).maybeSingle();
  if (!product) return;
  const add = qty > 0 ? qty : 1;
  const bag = await readBag();
  const found = bag.find((row) => row.slug === slug && row.size === size);
  if (found) found.qty += add;
  else bag.push({ slug: product.slug, name: product.name, size, price: product.price, qty: add });
  await writeBag(bag);
}

export async function updateBagQty(slug: string, size: string, qty: number) {
  const bag = await readBag();
  const found = bag.find((row) => row.slug === slug && row.size === size);
  if (!found) return;
  if (qty <= 0) {
    await writeBag(bag.filter((row) => !(row.slug === slug && row.size === size)));
  } else {
    found.qty = qty;
    await writeBag(bag);
  }
}

export async function removeFromBag(slug: string, size: string) {
  const bag = await readBag();
  await writeBag(bag.filter((row) => !(row.slug === slug && row.size === size)));
}

export async function clearBag() {
  await writeBag([]);
}
