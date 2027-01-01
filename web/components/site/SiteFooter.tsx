import Image from "next/image";
import Link from "next/link";

const COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  {
    title: "Shop",
    links: [
      ["New arrivals", "/collections/new-arrivals"],
      ["Occasion wear", "/collections/occasion-wear"],
      ["For her", "/collections/for-her"],
      ["All dresses", "/shop"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Track order", "/track"],
      ["Order or ask us", "/contact"],
      ["Shipping", "/shipping"],
      ["Returns", "/returns"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About", "/about"],
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
    ],
  },
  {
    title: "Account",
    links: [
      ["Sign in", "/login"],
      ["My orders", "/account/orders"],
      ["Wishlist", "/wishlist"],
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer>
      <div className="fwrap">
        <div className="fcols">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4>{col.title}</h4>
              {col.links.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <Link href="/" className="fsig" aria-label="Herde Clothing home">
          <Image
            src="/herde-script.png"
            alt="Herde Clothing"
            width={297}
            height={64}
          />
        </Link>

        <p className="fnote">© 2026 Herde Clothing</p>
      </div>
    </footer>
  );
}
