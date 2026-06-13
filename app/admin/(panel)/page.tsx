import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard — Beheer" };

export default async function DashboardPage() {
  const user = await requireAdmin();

  const [publishedPages, draftPages, posts, reviews, media, recentAudit] =
    await Promise.all([
      prisma.pageContent.count({ where: { status: "PUBLISHED" } }),
      prisma.pageContent.count({ where: { status: "DRAFT" } }),
      prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
      prisma.blogPost.count({ where: { status: "REVIEW" } }),
      prisma.mediaFile.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { user: true },
      }),
    ]);

  const stats = [
    { num: publishedPages, lbl: "Gepubliceerde pagina's" },
    { num: draftPages, lbl: "Concepten" },
    { num: posts, lbl: "Blogposts" },
    { num: media, lbl: "Mediabestanden" },
    { num: reviews, lbl: "Openstaande reviews" },
  ];

  return (
    <>
      <h1 className="admin-h1">Welkom, {user.name.split(" ")[0]}</h1>
      <p className="admin-sub">Beheer de inhoud van TPN | Toekomst Plan Nederland.</p>

      <div className="cards-row">
        {stats.map((s) => (
          <div className="stat-card" key={s.lbl}>
            <div className="num">{s.num}</div>
            <div className="lbl">{s.lbl}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2>Snelkoppelingen</h2>
        <div className="btn-row" style={{ marginTop: "var(--space-3)" }}>
          <Link className="abtn abtn-primary" href="/admin/homepage">
            Homepage bewerken
          </Link>
          <Link className="abtn abtn-secondary" href="/admin/blog/nieuw">
            Nieuw bericht
          </Link>
          <Link className="abtn abtn-ghost" href="/admin/paginas/nieuw">
            Nieuwe pagina
          </Link>
          <Link className="abtn abtn-ghost" href="/admin/media">
            Media uploaden
          </Link>
        </div>
      </div>

      <div className="panel">
        <h2>Recente activiteit</h2>
        {recentAudit.length === 0 ? (
          <p className="empty-state">Nog geen activiteit.</p>
        ) : (
          <table className="atable">
            <thead>
              <tr>
                <th>Wanneer</th>
                <th>Gebruiker</th>
                <th>Actie</th>
                <th>Omschrijving</th>
              </tr>
            </thead>
            <tbody>
              {recentAudit.map((log) => (
                <tr key={log.id}>
                  <td>{log.createdAt.toLocaleString("nl-NL")}</td>
                  <td>{log.user?.name ?? "—"}</td>
                  <td>{log.action}</td>
                  <td>{log.description ?? log.entityType ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
