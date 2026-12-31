import Link from "next/link";
import HeroCarousel from "@/components/home/HeroCarousel";
import HomeSections from "@/components/home/HomeSections";
import NameStrip from "@/components/site/NameStrip";
import { PRODUCTS, inr } from "@/lib/products";

export default function HomePage() {
  const heroItems = PRODUCTS.slice(0, 8).map((p) => ({
    name: p.name,
    price: inr(p.price),
    image: p.image,
  }));

  return (
    <>
      <section className="hero2">
        <div className="w">
          <div className="col">
            <h1>
              Festive
              <br />
              <em>collection</em>
            </h1>
            <p className="lede">
              Party dresses for girls in ivory, lilac, burgundy, blush and sage.
            </p>
          </div>
          <HeroCarousel items={heroItems} />
          <Link className="cta" href="/#new">
            Shop now
          </Link>
        </div>
      </section>

      <NameStrip />

      <HomeSections />

      <section id="contact">
        <div className="w">
          <h2>Order or ask us</h2>
          <p>
            WhatsApp: your number
            <br />
            Instagram: your page name
          </p>
        </div>
      </section>
    </>
  );
}
