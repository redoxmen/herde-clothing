"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { addToBag, toggleWish, useWishlist } from "@/components/shop/localShop";
import { HeartIcon } from "@/components/site/icons";
import { SIZES, inr, type Product } from "@/lib/products";

type ProductCardProps = {
  product: Product;
  isNew?: boolean;
};

// Dress card: photo, heart, NEW tag, name, price, size, Add button.
export default function ProductCard({ product, isNew = false }: ProductCardProps) {
  const [size, setSize] = useState(SIZES[0]);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);
  const wish = useWishlist();
  const on = Boolean(wish[product.slug]);

  const handleAdd = () => {
    addToBag({ slug: product.slug, name: product.name, size, price: product.price });
    setAdded(true);
    if (addedTimer.current) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article data-name={product.name.toLowerCase()}>
      <div className="imgw">
        <Image
          className="ph"
          src={product.image}
          alt={product.name}
          width={376}
          height={509}
          sizes="(min-width: 840px) 232px, 46vw"
        />
      </div>

      <button
        type="button"
        className={on ? "hrt on" : "hrt"}
        aria-label={on ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        aria-pressed={on}
        onClick={() => toggleWish(product.slug)}
      >
        <HeartIcon size={20} />
      </button>

      {isNew && <span className="tg">New</span>}

      <h3>{product.name}</h3>
      <p>{inr(product.price)}</p>

      <label>
        Size{" "}
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          {SIZES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="add"
        aria-label={`Add ${product.name} to bag`}
        onClick={handleAdd}
      >
        {added ? "Added" : "Add"}
      </button>
    </article>
  );
}
