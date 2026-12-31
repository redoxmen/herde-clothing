import Link from "next/link";
import { connection } from "next/server";
import ProductCard from "@/components/shop/ProductCard";
import { getCollections, getBrowseProducts } from "@/lib/catalog";

const SIZES = ["1–2 years", "2–3 years", "3–4 years", "4–5 years"];

function buildHref(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/shop?${query}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string; size?: string; sort?: string }>;
}) {
  await connection();
  const sp = await searchParams;

  const collections = await getCollections();
  const sort = sp.sort === "price-asc" || sp.sort === "price-desc" ? sp.sort : "new";
  const products = await getBrowseProducts({ collection: sp.collection, size: sp.size, sort });

  return (
    <section className="col">
      <div className="w head">
        <h2>All dresses</h2>
      </div>

      <div className="w" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
        <Link href={buildHref({ size: sp.size, sort: sp.sort })} className={!sp.collection ? "va" : undefined}>
          All collections
        </Link>
        {collections.map((collection) => (
          <Link
            key={collection.slug}
            href={buildHref({ collection: collection.slug, size: sp.size, sort: sp.sort })}
            className={sp.collection === collection.slug ? "va" : undefined}
          >
            {collection.title}
          </Link>
        ))}
      </div>

      <div className="w" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
        <Link href={buildHref({ collection: sp.collection, sort: sp.sort })} className={!sp.size ? "va" : undefined}>
          All sizes
        </Link>
        {SIZES.map((size) => (
          <Link
            key={size}
            href={buildHref({ collection: sp.collection, size, sort: sp.sort })}
            className={sp.size === size ? "va" : undefined}
          >
            {size}
          </Link>
        ))}
      </div>

      <div className="w" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        <Link href={buildHref({ collection: sp.collection, size: sp.size })} className={sort === "new" ? "va" : undefined}>
          New first
        </Link>
        <Link href={buildHref({ collection: sp.collection, size: sp.size, sort: "price-asc" })} className={sort === "price-asc" ? "va" : undefined}>
          Price low to high
        </Link>
        <Link href={buildHref({ collection: sp.collection, size: sp.size, sort: "price-desc" })} className={sort === "price-desc" ? "va" : undefined}>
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
