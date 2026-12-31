"use server";

import { createClient } from "@/lib/supabase/server";

export async function getWishlistStatusAction(): Promise<{ signedIn: boolean; slugs: string[] }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { signedIn: false, slugs: [] };

  const { data } = await supabase
    .from("wishlists")
    .select("products(slug)")
    .eq("user_id", user.id);

  const slugs = (data ?? [])
    .map((row: { products: { slug: string } | null }) => row.products?.slug)
    .filter((s): s is string => Boolean(s));

  return { signedIn: true, slugs };
}

export async function toggleWishlistDbAction(slug: string, add: boolean) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: product } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
  if (!product) return;

  if (add) {
    await supabase.from("wishlists").upsert({ user_id: user.id, product_id: product.id });
  } else {
    await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", product.id);
  }
}
