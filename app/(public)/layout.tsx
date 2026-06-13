import SiteHeader from "@/components/public/SiteHeader";
import SiteFooter from "@/components/public/SiteFooter";
import SiteBehaviors from "@/components/public/SiteBehaviors";
import { getNavigation, getSettings } from "@/lib/cms/content";
import { getCurrentUser } from "@/lib/auth/session";
import { canAccessAdmin } from "@/lib/permissions/roles";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [headerNav, settings, user] = await Promise.all([
    getNavigation("HEADER"),
    getSettings(),
    getCurrentUser(),
  ]);

  // Maintenance mode hides the public site, but admins can still browse it.
  if (settings.maintenanceMode && !(user && canAccessAdmin(user.role))) {
    return (
      <main id="main">
        <section className="page-hero grid-motif" aria-labelledby="onderhoud-title">
          <div className="container">
            <span className="kicker">Onderhoud</span>
            <h1 id="onderhoud-title">Even geduld</h1>
            <p>
              {settings.siteName} wordt op dit moment bijgewerkt. De site is zo
              weer beschikbaar.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Direct naar de inhoud
      </a>
      <SiteHeader items={headerNav} logoText={settings.logoText} brandSub={settings.brandSub} />
      <main id="main">{children}</main>
      <SiteFooter />
      <SiteBehaviors />
    </>
  );
}
