import Splash from "@/components/loading/Splash";
import BottomBar from "@/components/site/BottomBar";
import SiteChrome from "@/components/site/SiteChrome";
import SiteFooter from "@/components/site/SiteFooter";

// Comes from admin settings in a later step.
const ANNOUNCEMENT = "New arrivals are here. Shop the festive collection.";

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
        <p>{ANNOUNCEMENT}</p>
      </div>
      <SiteChrome />
      <main id="main">{children}</main>
      <SiteFooter />
      <BottomBar />
    </>
  );
}
