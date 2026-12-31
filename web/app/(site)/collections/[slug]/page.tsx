import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductCard from "@/components/shop/ProductCard";
import { getCollections, getBrowseProducts } from "@/lib/catalog";

const SIZES = ["1–2 years", "2–3 years", "3–4 years", "4–5 years"];

function buildHref(base: string, params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `${base}?${query}` : base;
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ size?: string; sort?: string }>;
}) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;

  const collections = await getCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  const sort = sp.sort === "price-asc" || sp.sort === "price-desc" ? sp.sort : "new";
  const products = await getBrowseProducts({ collection: slug, size: sp.size, sort });

  return (
    <section className="col">
      <div className="w head">
        <h2>{collection.title}</h2>
      </div>

      <div className="w" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        <Link href={buildHref(`/collections/${slug}`, { sort: sp.sort })} className={!sp.size ? "va" : undefined}>
          All sizes
        </Link>
        {SIZES.map((size) => (
          <Link
            key={size}
            href={buildHref(`/collections/${slug}`, { size, sort: sp.sort })}
            className={sp.size === size ? "va" : undefined}
          >
            {size}
          </Link>
        ))}
      </div>

      <div className="w" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        <Link href={buildHref(`/collections/${slug}`, { size: sp.size })} className={sort === "new" ? "va" : undefined}>
          New first
        </Link>
        <Link href={buildHref(`/collections/${slug}`, { size: sp.size, sort: "price-asc" })} className={sort === "price-asc" ? "va" : undefined}>
          Price low to high
        </Link>
        <Link href={buildHref(`/collections/${slug}`, { size: sp.size, sort: "price-desc" })} className={sort === "price-desc" ? "va" : undefined}>
          Price high to low
        </Link>
      </div>

      <div className="w">
        {products.length === 0 ? (
          <p className="none">No dress found.</p>
        ) : (
          <div className="rail grid">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} isNew={product.isNew} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
