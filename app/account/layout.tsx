import { getNavigation, getSettings } from "@/lib/cms/content";
import SiteHeader from "@/components/public/SiteHeader";
import SiteFooter from "@/components/public/SiteFooter";
import SiteBehaviors from "@/components/public/SiteBehaviors";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [nav, settings] = await Promise.all([
    getNavigation("HEADER"),
    getSettings(),
  ]);

  return (
    <>
      <a className="skip-link" href="#main">
        Direct naar de inhoud
      </a>
      <SiteHeader items={nav} logoText={settings.logoText} brandSub={settings.brandSub} />
      <main id="main">{children}</main>
      <SiteFooter />
      <SiteBehaviors />
    </>
  );
}
