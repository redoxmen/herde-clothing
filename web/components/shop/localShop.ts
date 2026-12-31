"use client";

import { useEffect, useState } from "react";
import { getWishlistStatusAction, toggleWishlistDbAction } from "@/app/(site)/actions/wishlist";

// Temporary local wishlist and bag, kept in the browser.
// Step 5 moves the wishlist to Supabase and Step 7 moves the bag to a cookie.

const WISH_KEY = "herde-wish";
const BAG_KEY = "herde-bag";
const EVENT = "herde-shop-change";

export type BagItem = {
  slug: string;
  name: string;
  size: string;
  price: number;
  qty: number;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const value = JSON.parse(raw);
    return value && typeof value === "object" ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode: keep the change in memory for this page only.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function readWish(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  return readJson<Record<string, boolean>>(WISH_KEY, {});
}

export function readBag(): BagItem[] {
  if (typeof window === "undefined") return [];
  const value = readJson<BagItem[]>(BAG_KEY, []);
  return Array.isArray(value) ? value : [];
}

export function toggleWish(slug: string) {
  const wish = readWish();
  const adding = !wish[slug];
  if (wish[slug]) delete wish[slug];
  else wish[slug] = true;
  writeJson(WISH_KEY, wish);
  void toggleWishlistDbAction(slug, adding).catch(() => {});
}

export function addToBag(item: Omit<BagItem, "qty"> & { qty?: number }) {
  const qty = item.qty && item.qty > 0 ? item.qty : 1;
  const bag = readBag();
  const found = bag.find((row) => row.slug === item.slug && row.size === item.size);
  if (found) found.qty += qty;
  else bag.push({ ...item, qty });
  writeJson(BAG_KEY, bag);
}

export function useWishlist(): Record<string, boolean> {
  const [wish, setWish] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const update = () => setWish(readWish());
    const first = window.setTimeout(update, 0);
    getWishlistStatusAction()
      .then((res) => {
        if (res.signedIn) {
          const record: Record<string, boolean> = {};
          for (const s of res.slugs) record[s] = true;
          writeJson(WISH_KEY, record);
          setWish(record);
        }
      })
      .catch(() => {});
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return wish;
}

export function useShopCounts() {
  const [counts, setCounts] = useState({ wish: 0, bag: 0 });

  useEffect(() => {
    const update = () => {
      setCounts({
        wish: Object.keys(readWish()).length,
        bag: readBag().reduce((sum, row) => sum + row.qty, 0),
      });
    };
    const first = window.setTimeout(update, 0);
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return counts;
}
