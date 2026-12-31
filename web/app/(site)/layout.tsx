import Link from "next/link";
import Splash from "@/components/loading/Splash";
import BottomBar from "@/components/site/BottomBar";
import SiteChrome from "@/components/site/SiteChrome";
import SiteFooter from "@/components/site/SiteFooter";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Splash />
      <div className="ann">
        <p>
          New: the festive collection is here 🎉 <Link href="/#new">Shop now</Link>
        </p>
      </div>
      <SiteChrome />
      <main id="main">{children}</main>
      <SiteFooter />
      <BottomBar />
    </>
  );
}
