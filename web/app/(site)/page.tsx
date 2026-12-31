import Link from "next/link";
import { connection } from "next/server";
import HeroCarousel from "@/components/home/HeroCarousel";
import HomeSections from "@/components/home/HomeSections";
import NameStrip from "@/components/site/NameStrip";
import { getHomeData } from "@/lib/catalog";

export default async function HomePage() {
  await connection();
  const data = await getHomeData();

  const contactLines = [
    data.contact.whatsapp ? `WhatsApp: ${data.contact.whatsapp}` : "WhatsApp: your number",
    data.contact.instagram ? `Instagram: ${data.contact.instagram}` : "Instagram: your page name",
    data.contact.email ? `Email: ${data.contact.email}` : "",
  ].filter(Boolean);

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
          <HeroCarousel items={data.heroItems} />
          <Link className="cta" href="/#new">
            Shop now
          </Link>
        </div>
      </section>

      <NameStrip />

      <HomeSections data={data} />

      <section id="contact">
        <div className="w">
          <h2>Order or ask us</h2>
          <p>
            {contactLines.map((line, i) => (
              <span key={line}>
                {i > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </p>
        </div>
      </section>
    </>
  );
}
