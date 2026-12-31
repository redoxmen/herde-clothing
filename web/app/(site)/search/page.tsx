import { connection } from "next/server";
import ProductCard from "@/components/shop/ProductCard";
import { searchProducts, getBrowseProducts } from "@/lib/catalog";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const products = q ? await searchProducts(q) : await getBrowseProducts({});

  return (
    <section className="col">
      <div className="w head">
        <h2>{q ? `Search: ${q}` : "Search"}</h2>
      </div>

      <div className="w" style={{ marginBottom: "16px" }}>
        <form action="/search" method="get" style={{ display: "flex", gap: "8px" }}>
          <input type="search" name="q" defaultValue={q} placeholder="Search for dresses" style={{ flex: 1, padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px" }} />
          <button type="submit" className="add" style={{ width: "auto", padding: "8px 16px" }}>
            Search
          </button>
        </form>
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
