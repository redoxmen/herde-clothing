"use client";

import { useRef, useState } from "react";
import { addToBag, toggleWish, useWishlist } from "@/components/shop/localShop";
import { addToBagAction } from "@/app/(site)/bag/actions";
import { HeartIcon } from "@/components/site/icons";
import type { ProductDetail } from "@/lib/catalog";
import { inr } from "@/lib/format";

export default function DressActions({ product }: { product: ProductDetail }) {
  const inStockVariants = product.variants.filter((v) => v.stock > 0);
  const [size, setSize] = useState(inStockVariants[0]?.size ?? product.variants[0]?.size ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);
  const wish = useWishlist();
  const on = Boolean(wish[product.slug]);

  const selectedVariant = product.variants.find((v) => v.size === size);
  const inStock = (selectedVariant?.stock ?? 0) > 0;

  const handleAdd = () => {
    if (!inStock) return;
    addToBag({ slug: product.slug, name: product.name, size, price: product.price, qty });
    void addToBagAction(product.slug, size).catch(() => {});
    setAdded(true);
    if (addedTimer.current) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div>
      <p style={{ fontSize: "1.4rem", fontWeight: 600, color: "var(--green, #00450E)", margin: "8px 0" }}>
        {inr(product.price)}
        {product.comparePrice && product.comparePrice > product.price ? (
          <span style={{ marginLeft: "8px", textDecoration: "line-through", color: "#888", fontSize: "1rem" }}>
            {inr(product.comparePrice)}
          </span>
        ) : null}
      </p>

      <label style={{ display: "block", margin: "12px 0" }}>
        Size{" "}
        <select value={size} onChange={(e) => setSize(e.target.value)} disabled={inStockVariants.length === 0}>
          {product.variants.map((v) => (
            <option key={v.size} value={v.size} disabled={v.stock <= 0}>
              {v.size} {v.stock <= 0 ? "(out of stock)" : ""}
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: "block", margin: "12px 0" }}>
        Quantity{" "}
        <input
          type="number"
          min={1}
          max={selectedVariant?.stock ?? 1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          style={{ width: "70px", padding: "4px 8px" }}
        />
      </label>

      <div style={{ display: "flex", gap: "8px", alignItems: "center", margin: "16px 0" }}>
        <button type="button" className="add" onClick={handleAdd} disabled={!inStock} style={{ flex: 1 }}>
          {added ? "Added" : inStock ? "Add to bag" : "Out of stock"}
        </button>
        <button
          type="button"
          className={on ? "hrt on" : "hrt"}
          aria-label={on ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={on}
          onClick={() => toggleWish(product.slug)}
        >
          <HeartIcon size={20} />
        </button>
      </div>

      {product.description ? <p style={{ marginTop: "16px" }}>{product.description}</p> : null}
      <p style={{ marginTop: "12px", color: "#666" }}>Delivery: 3-7 days. Free returns if it does not fit.</p>
    </div>
  );
}
