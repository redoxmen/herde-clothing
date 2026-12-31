"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import ProductCard from "@/components/shop/ProductCard";
import { HOME_SECTIONS, HOME_TILES, PRODUCTS } from "@/lib/products";

const bySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));

// One circle per dress, in the same order as the cards, like apple-inspir.
const STYLES = PRODUCTS.map((p) => {
  const words = p.name.split(" ");
  return {
    q: words[0].toLowerCase(),
    label: words.slice(0, 2).join(" "),
    image: p.image,
  };
});

function TrustIcon({ paths }: { paths: string[] }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const TRUST = [
  {
    paths: [
      "M3 7h11v9H3zM14 10h4l3 3v3h-7z",
      "M7 18a1.5 1.5 0 1 0 0 .01",
      "M17 18a1.5 1.5 0 1 0 0 .01",
    ],
    title: "Fast delivery",
    text: "To your door",
  },
  { paths: ["M4 12a8 8 0 108-8H7M7 1L4 4l3 3"], title: "Easy returns", text: "If it does not fit" },
  { paths: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M9 12l2 2 4-4"], title: "Secure payment", text: "Safe and simple" },
  { paths: ["M4 5h16v11H9l-5 4z"], title: "Friendly help", text: "Ask us anything" },
];

// Shop by style, promo tiles, trust strip, and the three dress rails.
export default function HomeSections() {
  const [activeStyle, setActiveStyle] = useState(0);
  const [query, setQuery] = useState("");
  const [openAll, setOpenAll] = useState<Record<string, boolean>>({});

  const visibleSections = useMemo(
    () =>
      HOME_SECTIONS.map((section) => ({
        ...section,
        products: section.slugs
          .map((slug) => bySlug.get(slug))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
          .filter((p) => p.name.toLowerCase().includes(query)),
      })),
    [query],
  );

  const anyVisible = visibleSections.some((s) => s.products.length > 0);

  const pickStyle = (index: number) => {
    setActiveStyle(index);
    const q = index === 0 ? "" : STYLES[index - 1].q;
    setQuery(q);
    if (q) document.getElementById("new")?.scrollIntoView();
  };

  return (
    <>
      <section className="shop" aria-label="Shop by style">
        <div className="w">
          <h2>Shop by style</h2>
          <div className="circ">
            <button type="button" className={activeStyle === 0 ? "on" : undefined} onClick={() => pickStyle(0)}>
              <span className="cp all">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="4" y="4" width="7" height="7" rx="1" />
                  <rect x="13" y="4" width="7" height="7" rx="1" />
                  <rect x="4" y="13" width="7" height="7" rx="1" />
                  <rect x="13" y="13" width="7" height="7" rx="1" />
                </svg>
              </span>
              <i>All dresses</i>
            </button>

            {STYLES.map((style, i) => (
              <button
                key={`${style.q}-${i}`}
                type="button"
                className={activeStyle === i + 1 ? "on" : undefined}
                onClick={() => pickStyle(i + 1)}
              >
                <span className="cp">
                  <Image src={style.image} alt="" width={72} height={72} sizes="72px" />
                </span>
                <i>{style.label}</i>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="tiles" aria-label="Collections">
        <div className="w">
          {HOME_TILES.map((tile) => (
            <a className="tile" key={tile.href} href={tile.href} style={{ background: tile.bg }}>
              <span>
                <b>{tile.title}</b>
                <em>Shop now</em>
              </span>
              <Image
                src={bySlug.get(tile.slug)?.image ?? ""}
                alt=""
                width={376}
                height={509}
                sizes="(min-width: 840px) 33vw, 78vw"
              />
            </a>
          ))}
        </div>
      </section>

      <section className="trust" aria-label="Why shop with us">
        <div className="w">
          <div className="g">
            {TRUST.map((item) => (
              <div className="it" key={item.title}>
                <span className="ic">
                  <TrustIcon paths={item.paths} />
                </span>
                <div>
                  <b>{item.title}</b>
                  <span className="t">{item.text}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="smp">Sample text, replace with your real policies</p>
        </div>
      </section>

      <p className="none" hidden={anyVisible}>
        No dress found.
      </p>

      {visibleSections.map((section) => {
        if (section.products.length === 0) return null;
        const open = Boolean(openAll[section.id]);

        return (
          <section id={section.id} className="col" key={section.id}>
            <div className="w head">
              <h2>{section.title}</h2>
              <button
                type="button"
                className="va"
                aria-expanded={open}
                onClick={() => setOpenAll((prev) => ({ ...prev, [section.id]: !open }))}
              >
                {open ? "Show less" : "View all"}
              </button>
            </div>
            <div className={open ? "rail grid" : "rail"}>
              {section.products.map((product) => (
                <ProductCard
                  key={`${section.id}-${product.slug}`}
                  product={product}
                  isNew={Boolean(section.newTag)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
