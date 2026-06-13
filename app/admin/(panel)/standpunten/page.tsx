import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import ThemesList from "@/components/admin/ThemesList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Standpunten — Beheer" };

export default async function StandpuntenAdmin() {
  const user = await requireAbility("content.edit");
  const themes = await prisma.policyTheme.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { proposals: true } } },
  });

  return (
    <>
      <div className="panel-section-title">
        <div>
          <h1 className="admin-h1">Standpunten</h1>
          <p className="admin-sub" style={{ marginBottom: 0 }}>
            Beheer de thema's en voorstellen die op de standpunten-pagina verschijnen.
          </p>
        </div>
        <Link className="abtn abtn-primary" href="/admin/standpunten/nieuw">
          Nieuw thema
        </Link>
      </div>
      <ThemesList
        canDelete={can(user, "content.delete")}
        themes={themes.map((t) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          summary: t.summary,
          active: t.active,
          proposalCount: t._count.proposals,
        }))}
      />
    </>
  );
}
