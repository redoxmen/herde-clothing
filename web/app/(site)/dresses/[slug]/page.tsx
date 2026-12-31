import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductCard from "@/components/shop/ProductCard";
import DressActions from "@/components/shop/DressActions";
import { getProduct, getRelatedProducts } from "@/lib/catalog";

export default async function DressPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(slug, 4);

  return (
    <section className="col">
      <div className="w" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }}>
        <div>
          <div style={{ position: "relative" }}>
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt ?? product.name}
              width={376}
              height={509}
              sizes="(min-width: 840px) 50vw, 100vw"
              priority
              style={{ width: "100%", height: "auto", borderRadius: "12px" }}
            />
          </div>
          {product.images.length > 1 ? (
            <div style={{ display: "flex", gap: "8px", marginTop: "8px", overflowX: "auto" }}>
              {product.images.map((img) => (
                <Image
                  key={img.url}
                  src={img.url}
                  alt={img.alt ?? product.name}
                  width={80}
                  height={107}
                  sizes="80px"
                  style={{ borderRadius: "8px", flex: "0 0 auto" }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h1 style={{ marginBottom: "4px" }}>{product.name}</h1>
          <DressActions product={product} />
        </div>
      </div>

      {related.length > 0 ? (
        <div className="w" style={{ marginTop: "32px" }}>
          <h2>Related dresses</h2>
          <div className="rail grid">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} isNew={p.isNew} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
