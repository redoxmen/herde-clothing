import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";
import { inr } from "@/lib/format";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type VariantRow = Database["public"]["Tables"]["product_variants"]["Row"];
type CollectionRow = Database["public"]["Tables"]["collections"]["Row"];

export type Product = {
  slug: string;
  name: string;
  price: number;
  image: string;
  sizes: string[];
  isNew: boolean;
};

export type HeroItem = {
  name: string;
  price: string;
  image: string;
};

export type HomeSection = {
  id: "new" | "occ" | "her";
  title: string;
  slugs: string[];
  newTag?: boolean;
};

export type HomeTile = {
  href: string;
  title: string;
  bg: string;
  image: string;
};

export type HomeStyle = {
  q: string;
  label: string;
  image: string;
};

export type HomeData = {
  heroItems: HeroItem[];
  products: Product[];
  sections: HomeSection[];
  tiles: HomeTile[];
  styles: HomeStyle[];
  contact: { whatsapp: string; instagram: string; email: string };
};

const TILE_BACKGROUNDS: Record<string, string> = {
  "new-arrivals": "#E9DEC8",
  "occasion-wear": "#D5E8CF",
  "for-her": "#F3D9DE",
};

function publicUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
  return `${base}/storage/v1/object/public/products/${path}`;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function firstImage(images: ImageRow[]) {
  const sorted = [...images].sort((a, b) => a.position - b.position);
  return sorted[0]?.storage_path ?? null;
}

function sortVariants(variants: VariantRow[]) {
  return [...variants].sort((a, b) => a.position - b.position);
}

export async function getHomeData(): Promise<HomeData> {
  const supabase = await createClient();

  const [{ data: collections }, { data: products }, { data: settings }] = await Promise.all([
    supabase.from("collections").select("slug, title, image_path, position, is_active").eq("is_active", true).order("position"),
    supabase
      .from("products")
      .select("slug, name, price, is_new, is_active, product_images(storage_path, position), product_variants(size_label, stock, position), product_collections(collections(slug))")
      .eq("is_active", true)
      .order("created_at"),
    supabase.from("settings").select("key, value"),
  ]);

  const productRows = (products ?? []) as Array<
    ProductRow & {
      product_images: ImageRow[] | null;
      product_variants: VariantRow[] | null;
      product_collections: { collections: { slug: string } | null }[] | null;
    }
  >;

  const mappedProducts: Product[] = productRows.map((row) => {
    const images = asArray<ImageRow>(row.product_images);
    const variants = sortVariants(asArray<VariantRow>(row.product_variants));
    const path = firstImage(images) ?? `${row.slug}.webp`;
    return {
      slug: row.slug,
      name: row.name,
      price: row.price,
      image: publicUrl(path),
      sizes: variants.map((v) => v.size_label),
      isNew: row.is_new,
    };
  });

  const bySlug = new Map(mappedProducts.map((p) => [p.slug, p]));

  const collectionBySlug = new Map((collections ?? []).map((c) => [c.slug, c as CollectionRow]));

  const collectionSlugs = (collection: string) =>
    productRows
      .filter((row) =>
        asArray<{ collections: { slug: string } | null }>(row.product_collections).some(
          (link) => link.collections?.slug === collection,
        ),
      )
      .map((row) => row.slug);

  const newSlugs = collectionSlugs("new-arrivals");
  const occSlugs = collectionSlugs("occasion-wear");
  const herSlugs = collectionSlugs("for-her");

  const sectionTitle = (slug: string, fallback: string) => collectionBySlug.get(slug)?.title ?? fallback;

  const sections: HomeSection[] = [
    { id: "new", title: sectionTitle("new-arrivals", "New arrivals"), slugs: newSlugs.length ? newSlugs : mappedProducts.map((p) => p.slug), newTag: true },
    { id: "occ", title: sectionTitle("occasion-wear", "Occasion wear"), slugs: occSlugs },
    { id: "her", title: sectionTitle("for-her", "For her"), slugs: herSlugs },
  ];

  const tiles: HomeTile[] = (collections ?? []).map((c) => {
    const coverSlug = (c.image_path ?? "").replace(/\.webp$/, "");
    const image = bySlug.get(coverSlug)?.image ?? publicUrl(c.image_path ?? `${coverSlug}.webp`);
    return {
      href: `#${slugToSectionId(c.slug)}`,
      title: c.title,
      bg: TILE_BACKGROUNDS[c.slug] ?? "#E9DEC8",
      image,
    };
  });

  const styles: HomeStyle[] = mappedProducts.slice(0, 8).map((p) => {
    const words = p.name.split(" ");
    return {
      q: words[0].toLowerCase(),
      label: words.slice(0, 2).join(" "),
      image: p.image,
    };
  });

  const heroItems: HeroItem[] = mappedProducts.slice(0, 8).map((p) => ({
    name: p.name,
    price: inr(p.price),
    image: p.image,
  }));

  const contactRow = (settings ?? []).find((s) => s.key === "contact");
  const contactValue = (contactRow?.value ?? {}) as { whatsapp?: string; instagram?: string; email?: string };

  return {
    heroItems,
    products: mappedProducts,
    sections,
    tiles,
    styles,
    contact: {
      whatsapp: contactValue.whatsapp ?? "",
      instagram: contactValue.instagram ?? "",
      email: contactValue.email ?? "",
    },
  };
}

function slugToSectionId(slug: string): "new" | "occ" | "her" {
  if (slug === "occasion-wear") return "occ";
  if (slug === "for-her") return "her";
  return "new";
}
