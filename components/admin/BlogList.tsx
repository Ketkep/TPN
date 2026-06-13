"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setPostStatus, deletePost } from "@/lib/actions/blog";

export interface BlogRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  authorName: string;
  categoryName: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

type PostStatus = "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED";

const STATUS_LABELS: Record<string, string> = {
  PUBLISHED: "Gepubliceerd",
  DRAFT: "Concept",
  REVIEW: "Review",
  ARCHIVED: "Gearchiveerd",
};

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: "badge-published",
  DRAFT: "badge-draft",
  REVIEW: "badge-review",
  ARCHIVED: "badge-archived",
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function BlogList({
  posts,
  canPublish,
  canDelete,
  canEditAny,
}: {
  posts: BlogRow[];
  canPublish: boolean;
  canDelete: boolean;
  canEditAny: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [authorFilter, setAuthorFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const authors = useMemo(
    () => Array.from(new Set(posts.map((p) => p.authorName))).sort(),
    [posts],
  );
  const categories = useMemo(
    () =>
      Array.from(
        new Set(posts.map((p) => p.categoryName).filter((c): c is string => !!c)),
      ).sort(),
    [posts],
  );

  const visible = posts.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (authorFilter !== "ALL" && p.authorName !== authorFilter) return false;
    if (categoryFilter !== "ALL" && (p.categoryName ?? "") !== categoryFilter) return false;
    if (query.trim() && !p.title.toLowerCase().includes(query.trim().toLowerCase())) return false;
    return true;
  });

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

  const changeStatus = (id: string, status: PostStatus, okMsg: string) =>
    run(() => setPostStatus(id, status), okMsg);

  const handleDelete = (id: string) => {
    if (!confirm("Weet je zeker dat je dit bericht definitief wilt verwijderen?")) return;
    run(() => deletePost(id), "Bericht verwijderd.");
  };

  return (
    <div>
      <div className="toolbar">
        <input
          className="input grow"
          placeholder="Zoek op titel…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">Alle statussen</option>
          <option value="PUBLISHED">Gepubliceerd</option>
          <option value="DRAFT">Concept</option>
          <option value="REVIEW">Review</option>
          <option value="ARCHIVED">Gearchiveerd</option>
        </select>
        {canEditAny && (
          <select className="input" value={authorFilter} onChange={(e) => setAuthorFilter(e.target.value)}>
            <option value="ALL">Alle auteurs</option>
            {authors.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        )}
        <select className="input" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="ALL">Alle categorieën</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {flash && (
        <p className={`flash flash-${flash.type}`} style={{ marginBottom: ".75rem" }}>
          {flash.msg}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="empty-state">Geen berichten gevonden.</p>
      ) : (
        <table className="atable">
          <thead>
            <tr>
              <th>Titel</th>
              <th>Status</th>
              <th>Auteur</th>
              <th>Categorie</th>
              <th>Datum</th>
              <th aria-label="Acties" />
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.title}</strong>
                </td>
                <td>
                  <span className={`badge ${STATUS_BADGE[p.status] ?? "badge-draft"}`}>
                    {STATUS_LABELS[p.status] ?? p.status}
                  </span>
                </td>
                <td>{p.authorName}</td>
                <td>{p.categoryName ?? "—"}</td>
                <td>{formatDate(p.publishedAt ?? p.updatedAt)}</td>
                <td>
                  <div className="btn-row" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <Link className="abtn abtn-ghost" href={`/admin/blog/${p.id}`}>
                      Bewerken
                    </Link>

                    {p.status !== "REVIEW" && p.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        className="abtn abtn-secondary"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "REVIEW", "Ingediend ter review.")}
                      >
                        Ter review indienen
                      </button>
                    )}

                    {canPublish && p.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        className="abtn abtn-primary"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "PUBLISHED", "Bericht gepubliceerd.")}
                      >
                        Publiceren
                      </button>
                    )}

                    {canPublish && p.status === "PUBLISHED" && (
                      <button
                        type="button"
                        className="abtn abtn-secondary"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "DRAFT", "Bericht gedepubliceerd.")}
                      >
                        Depubliceren
                      </button>
                    )}

                    {canPublish && p.status !== "ARCHIVED" && (
                      <button
                        type="button"
                        className="abtn abtn-ghost"
                        disabled={pending}
                        onClick={() => changeStatus(p.id, "ARCHIVED", "Bericht gearchiveerd.")}
                      >
                        Archiveren
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        className="abtn abtn-danger"
                        disabled={pending}
                        onClick={() => handleDelete(p.id)}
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
