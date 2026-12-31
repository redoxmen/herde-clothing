"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BagIcon, DressIcon, HeartIcon, HomeIcon, SearchIcon } from "./icons";

const ITEMS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/shop", label: "Shop", Icon: DressIcon },
  { href: "/search", label: "Search", Icon: SearchIcon },
  { href: "/wishlist", label: "Wishlist", Icon: HeartIcon },
  { href: "/bag", label: "Bag", Icon: BagIcon },
];

export default function BottomBar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="bn" aria-label="Quick links">
      {ITEMS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
        >
          <Icon size={22} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
