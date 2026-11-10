import SiteChrome from "@/components/SiteChrome";
import SiteSplash from "@/components/SiteSplash";

export default function SiteLayout({ children }) {
  return (
    <>
      <SiteSplash />
      <SiteChrome>{children}</SiteChrome>
    </>
  );
}
