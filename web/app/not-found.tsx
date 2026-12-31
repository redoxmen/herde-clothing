import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="msg">
      <div>
        <div className="disc" aria-hidden="true">
          <Image src="/herde-symbol.png" alt="" width={375} height={500} />
        </div>
        <h1>Page not found</h1>
        <p>The page you looked for is not here.</p>
        <div className="actions">
          <Link className="cta" href="/">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
