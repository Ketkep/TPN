import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import { PAGE_SPECS } from "@/lib/cms/pages";
import FreePagesList from "@/components/admin/FreePagesList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pagina's — Beheer" };

export default async function PaginasHub() {
  const user = await requireAbility("content.edit");

  const pages = await prisma.page.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <>
      <div className="panel-section-title">
        <div>
          <h1 className="admin-h1">Pagina&apos;s</h1>
          <p className="admin-sub" style={{ marginBottom: 0 }}>
            Beheer de vaste pagina&apos;s van de site en maak losse, vrije pagina&apos;s met blokken.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-section-title">
          <h2>Vaste pagina&apos;s</h2>
        </div>
        <table className="atable">
          <thead>
            <tr>
              <th>Pagina</th>
              <th aria-label="Acties" />
            </tr>
          </thead>
          <tbody>
            {Object.values(PAGE_SPECS).map((spec) => (
              <tr key={spec.key}>
                <td>
                  <strong>{spec.label}</strong>
                </td>
                <td>
                  <div className="btn-row" style={{ justifyContent: "flex-end" }}>
                    <Link className="abtn abtn-ghost" href={`/admin/paginas/vast/${spec.key}`}>
                      Bewerken
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-section-title">
          <h2>Vrije pagina&apos;s</h2>
          <Link className="abtn abtn-primary" href="/admin/paginas/nieuw">
            Nieuwe pagina
          </Link>
        </div>
        <FreePagesList
          canPublish={can(user, "content.publish")}
          canDelete={can(user, "content.delete")}
          pages={pages.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            status: p.status,
          }))}
        />
      </div>
    </>
  );
}
