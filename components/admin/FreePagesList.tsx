"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setPageStatus, deletePage } from "@/lib/actions/freepages";

export interface PageRow {
  id: string;
  title: string;
  slug: string;
  status: string;
}

type PageStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

const STATUS_LABELS: Record<string, string> = {
  PUBLISHED: "Gepubliceerd",
  DRAFT: "Concept",
  ARCHIVED: "Gearchiveerd",
};

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: "badge-published",
  DRAFT: "badge-draft",
  ARCHIVED: "badge-archived",
};

export default function FreePagesList({
  pages,
  canPublish,
  canDelete,
}: {
  pages: PageRow[];
  canPublish: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    setFlash(null);
    startTransition(async () => {
      const res = await fn();
      if (res.ok) {
        setFlash({ type: "success", msg: okMsg });
        router.refresh();
      } else {
        setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
      }
    });
  };

  const changeStatus = (id: string, status: PageStatus, okMsg: string) =>
    run(() => setPageStatus(id, status), okMsg);

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Pagina "${title}" definitief verwijderen?`)) return;
    run(() => deletePage(id), "Pagina verwijderd.");
  };

  return (
    <div>
      {flash && (
        <p className={`flash flash-${flash.type}`} style={{ marginBottom: ".75rem" }}>
          {flash.msg}
        </p>
      )}

      {pages.length === 0 ? (
        <p className="empty-state">Nog geen vrije pagina&apos;s. Maak er een aan.</p>
      ) : (
        <table className="atable">
          <thead>
            <tr>
              <th>Titel</th>
              <th>Slug</th>
              <th>Status</th>
              <th aria-label="Acties" />
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.title}</strong>
                </td>
                <td>/{p.slug}</td>
                <td>
                  <span className={`badge ${STATUS_BADGE[p.status] ?? "badge-draft"}`}>
                    {STATUS_LABELS[p.status] ?? p.status}
                  </span>
                </td>
                <td>
                  <div className="btn-row" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <Link className="abtn abtn-ghost" href={`/admin/paginas/${p.id}`}>
                      Bewerken
                    </Link>

                    {canPublish && p.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        className="abtn abtn-primary"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "PUBLISHED", "Pagina gepubliceerd.")}
                      >
                        Publiceren
                      </button>
                    )}

                    {canPublish && p.status === "PUBLISHED" && (
                      <button
                        type="button"
                        className="abtn abtn-secondary"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "DRAFT", "Pagina gedepubliceerd.")}
                      >
                        Depubliceren
                      </button>
                    )}

                    {p.status !== "ARCHIVED" && (
                      <button
                        type="button"
                        className="abtn abtn-ghost"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "ARCHIVED", "Pagina gearchiveerd.")}
                      >
                        Archiveren
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        className="abtn abtn-danger"
                        disabled={pending}
                        onClick={() => handleDelete(p.id, p.title)}
                      >
                        Verwijderen
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
