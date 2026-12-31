import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { getCollections } from "@/lib/catalog";

export default async function CollectionsPage() {
  await connection();
  const collections = await getCollections();

  return (
    <section className="col">
      <div className="w head">
        <h2>Collections</h2>
      </div>
      <div className="w">
        {collections.length === 0 ? (
          <p className="none">No dress found.</p>
        ) : (
          <div className="rail grid">
            {collections.map((collection) => (
              <Link key={collection.slug} href={`/collections/${collection.slug}`} className="tile" style={{ background: "#E9DEC8" }}>
                <span>
                  <b>{collection.title}</b>
                  <em>{collection.count} dresses</em>
                </span>
                <Image src={collection.image} alt={collection.title} width={376} height={509} sizes="(min-width: 840px) 33vw, 78vw" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
