import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit-log — Beheer" };

const PAGE_SIZE = 50;

// Known audit actions, used to populate the filter dropdown.
const ACTIONS = [
  "LOGIN",
  "LOGOUT",
  "CONTENT_CREATE",
  "CONTENT_UPDATE",
  "CONTENT_PUBLISH",
  "CONTENT_ARCHIVE",
  "CONTENT_DELETE",
  "MEDIA_UPLOAD",
  "MEDIA_DELETE",
  "SETTINGS_UPDATE",
  "ROLE_CHANGE",
  "USER_CREATE",
  "USER_UPDATE",
  "USER_DELETE",
  "NAV_UPDATE",
] as const;

function formatDate(d: Date): string {
  return d.toLocaleString("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams?: Promise<{ action?: string; page?: string }>;
}) {
  // Audit-log is visible to Admin and above only.
  const user = await requireAdmin();
  if (!can(user, "content.delete")) redirect("/admin/geen-toegang");

  const params = (await searchParams) ?? {};
  const action =
    params.action && (ACTIONS as readonly string[]).includes(params.action)
      ? params.action
      : undefined;

  const pageNum = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const skip = (pageNum - 1) * PAGE_SIZE;

  const where = action ? { action } : {};

  const [entries, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { user: true },
      take: PAGE_SIZE,
      skip,
    }),
    prisma.auditLog.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasPrev = pageNum > 1;
  const hasNext = pageNum < totalPages;

  const linkFor = (p: number): string => {
    const qs = new URLSearchParams();
    if (action) qs.set("action", action);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `?${s}` : "?";
  };

  return (
    <section className="panel">
      <h1 className="admin-h1">Audit-log</h1>
      <p className="admin-sub">
        Overzicht van beheerhandelingen. Alleen-lezen.
      </p>

      <form method="get" className="toolbar">
        <select name="action" className="select" defaultValue={action ?? ""}>
          <option value="">Alle</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <button className="abtn abtn-secondary" type="submit">
          Filteren
        </button>
      </form>

      {entries.length === 0 ? (
        <p className="empty-state">Geen logregels gevonden.</p>
      ) : (
        <table className="atable">
          <thead>
            <tr>
              <th>Tijd</th>
              <th>Gebruiker</th>
              <th>Actie</th>
              <th>Type</th>
              <th>Omschrijving</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.createdAt)}</td>
                <td>{e.user?.name ?? "—"}</td>
                <td>{e.action}</td>
                <td>{e.entityType ?? "—"}</td>
                <td>{e.description ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="btn-row">
        {hasPrev ? (
          <a className="abtn abtn-ghost" href={linkFor(pageNum - 1)}>
            Vorige
          </a>
        ) : null}
        <span className="grow" />
        <span className="admin-sub">
          Pagina {pageNum} van {totalPages}
        </span>
        <span className="grow" />
        {hasNext ? (
          <a className="abtn abtn-ghost" href={linkFor(pageNum + 1)}>
            Volgende
          </a>
        ) : null}
      </div>
    </section>
  );
}
