import Link from "next/link";

export default function HomePage() {
  return (
    <section className="hero">
      <div className="w">
        <h1>
          Festive
          <br />
          <em>collection</em>
        </h1>
        <p>Party dresses for girls in ivory, lilac, burgundy, blush and sage.</p>
        <Link className="cta" href="/shop">
          Shop now
        </Link>
      </div>
    </section>
  );
}
