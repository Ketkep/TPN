import "../admin.css";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { ROLE_LABELS } from "@/lib/permissions/roles";
import { getSettings } from "@/lib/cms/content";
import Sidebar from "@/components/admin/Sidebar";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  const settings = await getSettings();

  // Build sidebar by ability so users never see links they cannot use.
  const contentItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/homepage", label: "Homepage" },
    { href: "/admin/paginas", label: "Pagina's" },
    { href: "/admin/standpunten", label: "Standpunten" },
    { href: "/admin/blog", label: "Blog" },
    { href: "/admin/media", label: "Media" },
  ];
  const siteItems = [{ href: "/admin/navigatie", label: "Navigatie" }];
  if (can(user, "settings.general")) siteItems.push({ href: "/admin/instellingen", label: "Instellingen" });
  const manageItems = [];
  manageItems.push({ href: "/admin/inzendingen", label: "Inzendingen" });
  if (can(user, "users.manage")) manageItems.push({ href: "/admin/gebruikers", label: "Gebruikers" });
  if (can(user, "admin.view")) manageItems.push({ href: "/admin/audit-log", label: "Audit-log" });

  // Editors and above see content tools; authors get a reduced set.
  const groups = [
    { title: "Inhoud", items: contentItems },
    { title: "Site", items: siteItems },
    { title: "Beheer", items: manageItems },
  ];

  // Show a persistent warning while the seed password is still in use.
  const seedPasswordActive = await usesSeedPassword();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          <img src="/assets/logo.png" alt="" />
          <span>{settings.logoText} Beheer</span>
        </Link>
        <Sidebar groups={groups} />
        <form action={logout} style={{ marginTop: "var(--space-5)" }}>
          <button className="abtn abtn-ghost" type="submit" style={{ width: "100%", justifyContent: "center", color: "#fff", borderColor: "rgba(255,255,255,.3)" }}>
            Uitloggen
          </button>
        </form>
      </aside>
      <div className="admin-main">
        <div className="admin-topbar">
          <Link href="/" className="abtn abtn-ghost" target="_blank">
            Bekijk website
          </Link>
          <div className="who">
            {user.name}
            <small>
              {ROLE_LABELS[user.role]} · {user.email}
            </small>
          </div>
        </div>
        <div className="admin-content">
          {seedPasswordActive && (
            <div className="admin-banner">
              ⚠ Het standaard seed-wachtwoord is nog actief. Wijzig dit direct via
              Gebruikers → eigen account voor een veilige installatie.
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

// Best-effort check: is any SUPER_ADMIN still using the documented seed
// password? Used only to show the dashboard warning banner.
async function usesSeedPassword(): Promise<boolean> {
  const { prisma } = await import("@/lib/db");
  const { verifyPassword } = await import("@/lib/auth/password");
  const seedEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@tpn.nl";
  const seedPassword = process.env.SEED_ADMIN_PASSWORD ?? "change-this-password";
  const admin = await prisma.user.findUnique({ where: { email: seedEmail } });
  if (!admin) return false;
  return verifyPassword(seedPassword, admin.passwordHash);
}
