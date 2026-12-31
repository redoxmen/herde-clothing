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
  createdAt: string;
  collections: string[];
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
    const collections = asArray<{ collections: { slug: string } | null }>(row.product_collections)
      .map((link) => link.collections?.slug)
      .filter((s): s is string => Boolean(s));
    return {
      slug: row.slug,
      name: row.name,
      price: row.price,
      image: publicUrl(path),
      sizes: variants.map((v) => v.size_label),
      isNew: row.is_new,
      createdAt: row.created_at,
      collections,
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

export type CollectionSummary = {
  slug: string;
  title: string;
  description: string | null;
  image: string;
  count: number;
};

export type BrowseFilters = {
  collection?: string;
  size?: string;
  sort?: "new" | "price-asc" | "price-desc";
  min?: number;
  max?: number;
  q?: string;
};

async function fetchAllProducts(): Promise<Product[]> {
  const data = await getHomeData();
  return data.products;
}

export async function getCollections(): Promise<CollectionSummary[]> {
  const supabase = await createClient();
  const [{ data: collections }, { data: products }] = await Promise.all([
    supabase.from("collections").select("slug, title, description, image_path, position, is_active").eq("is_active", true).order("position"),
    supabase.from("products").select("slug, product_collections(collections(slug))").eq("is_active", true),
  ]);

  const countByCollection = new Map<string, number>();
  for (const row of (products ?? []) as Array<{ product_collections: { collections: { slug: string } | null }[] | null }>) {
    for (const link of row.product_collections ?? []) {
      const slug = link.collections?.slug;
      if (slug) countByCollection.set(slug, (countByCollection.get(slug) ?? 0) + 1);
    }
  }

  return (collections ?? []).map((c) => ({
    slug: c.slug,
    title: c.title,
    description: c.description,
    image: publicUrl(c.image_path ?? `${c.slug}.webp`),
    count: countByCollection.get(c.slug) ?? 0,
  }));
}

export async function getCollection(slug: string): Promise<{ collection: CollectionSummary; products: Product[] } | null> {
  const collections = await getCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) return null;
  const products = (await fetchAllProducts()).filter((p) => p.collections.includes(slug));
  return { collection, products: sortProducts(products, "new") };
}

export async function getBrowseProducts(filters: BrowseFilters = {}): Promise<Product[]> {
  let products = await fetchAllProducts();

  if (filters.collection) {
    products = products.filter((p) => p.collections.includes(filters.collection!));
  }
  if (filters.size) {
    products = products.filter((p) => p.sizes.includes(filters.size!));
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(q));
  }
  if (typeof filters.min === "number") {
    products = products.filter((p) => p.price >= filters.min!);
  }
  if (typeof filters.max === "number") {
    products = products.filter((p) => p.price <= filters.max!);
  }

  return sortProducts(products, filters.sort ?? "new");
}

export async function searchProducts(query: string): Promise<Product[]> {
  return getBrowseProducts({ q: query });
}

function sortProducts(products: Product[], sort: BrowseFilters["sort"]): Product[] {
  const list = [...products];
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price);
  return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export type ProductImage = {
  url: string;
  alt: string | null;
  position: number;
};

export type ProductVariant = {
  size: string;
  stock: number;
  position: number;
};

export type ProductDetail = Product & {
  description: string | null;
  comparePrice: number | null;
  images: ProductImage[];
  variants: ProductVariant[];
};

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("slug, name, description, price, compare_price, is_new, is_active, created_at, product_images(storage_path, alt, position), product_variants(size_label, stock, position), product_collections(collections(slug))")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as {
    slug: string;
    name: string;
    description: string | null;
    price: number;
    compare_price: number | null;
    is_new: boolean;
    created_at: string;
    product_images: { storage_path: string; alt: string | null; position: number }[] | null;
    product_variants: { size_label: string; stock: number; position: number }[] | null;
    product_collections: { collections: { slug: string } | null }[] | null;
  };

  const images = (row.product_images ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((img) => ({ url: publicUrl(img.storage_path), alt: img.alt, position: img.position }));

  const variants = (row.product_variants ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((v) => ({ size: v.size_label, stock: v.stock, position: v.position }));

  const collections = (row.product_collections ?? [])
    .map((link) => link.collections?.slug)
    .filter((s): s is string => Boolean(s));

  const firstPath = images[0]?.url ?? publicUrl(`${row.slug}.webp`);

  return {
    slug: row.slug,
    name: row.name,
    price: row.price,
    image: firstPath,
    sizes: variants.map((v) => v.size),
    isNew: row.is_new,
    createdAt: row.created_at,
    collections,
    description: row.description,
    comparePrice: row.compare_price,
    images: images.length ? images : [{ url: publicUrl(`${row.slug}.webp`), alt: row.name, position: 0 }],
    variants,
  };
}

export async function getRelatedProducts(slug: string, limit = 4): Promise<Product[]> {
  const product = await getProduct(slug);
  const all = await fetchAllProducts();
  if (!product) return all.filter((p) => p.slug !== slug).slice(0, limit);
  const related = all.filter(
    (p) => p.slug !== slug && p.collections.some((c) => product.collections.includes(c)),
  );
  const list = related.length ? related : all.filter((p) => p.slug !== slug);
  return list.slice(0, limit);
}
