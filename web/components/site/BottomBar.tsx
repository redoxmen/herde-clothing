"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShopCounts } from "@/components/shop/localShop";
import { BagIcon, GridIcon, HeartIcon, HomeIcon, SearchIcon } from "./icons";

export default function BottomBar() {
  const pathname = usePathname();
  const counts = useShopCounts();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const focusSearch = () => {
    window.scrollTo({ top: 0 });
    window.dispatchEvent(new Event("herde-focus-search"));
  };

  return (
    <nav className="bn" aria-label="Quick links">
      <Link href="/" aria-current={isActive("/") ? "page" : undefined}>
        <HomeIcon size={22} />
        <span>Home</span>
      </Link>
      <Link href="/shop" aria-current={isActive("/shop") ? "page" : undefined}>
        <GridIcon size={22} />
        <span>Shop</span>
      </Link>
      <button type="button" onClick={focusSearch}>
        <SearchIcon size={22} />
        <span>Search</span>
      </button>
      <Link href="/wishlist" aria-current={isActive("/wishlist") ? "page" : undefined}>
        <HeartIcon size={22} />
        <span>Wishlist</span>
        {counts.wish > 0 && <b className="bd">{counts.wish}</b>}
      </Link>
      <Link href="/bag" aria-current={isActive("/bag") ? "page" : undefined}>
        <BagIcon size={22} />
        <span>Bag</span>
        {counts.bag > 0 && <b className="bd">{counts.bag}</b>}
      </Link>
    </nav>
  );
}
