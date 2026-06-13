"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setSubmissionStatus, deleteSubmission } from "@/lib/actions/submissions";

export interface SubmissionRow {
  id: string;
  type: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  createdAt: string;
}

type Tab = "ALL" | "NEW" | "HANDLED";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SubmissionsList({
  submissions,
  canDelete,
}: {
  submissions: SubmissionRow[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("ALL");
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  const visible = submissions.filter((s) => {
    if (tab === "ALL") return true;
    return s.status === tab;
  });

  const handleStatus = (id: string, status: "NEW" | "HANDLED") => {
    setFlash(null);
    startTransition(async () => {
      const res = await setSubmissionStatus(id, status);
      if (res.ok) {
        setFlash({ type: "success", msg: "Status bijgewerkt." });
        router.refresh();
      } else {
        setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Weet je zeker dat je deze inzending wilt verwijderen?")) return;
    setFlash(null);
    startTransition(async () => {
      const res = await deleteSubmission(id);
      if (res.ok) {
        setFlash({ type: "success", msg: "Inzending verwijderd." });
        router.refresh();
      } else {
        setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
      }
    });
  };

  return (
    <div>
      <div className="toolbar">
        <button
          type="button"
          className={`abtn ${tab === "ALL" ? "abtn-primary" : "abtn-ghost"}`}
          onClick={() => setTab("ALL")}
        >
          Alle
        </button>
        <button
          type="button"
          className={`abtn ${tab === "NEW" ? "abtn-primary" : "abtn-ghost"}`}
          onClick={() => setTab("NEW")}
        >
          Nieuw
        </button>
        <button
          type="button"
          className={`abtn ${tab === "HANDLED" ? "abtn-primary" : "abtn-ghost"}`}
          onClick={() => setTab("HANDLED")}
        >
          Afgehandeld
        </button>
      </div>

      {flash && (
        <p className={`flash flash-${flash.type}`} style={{ marginBottom: ".75rem" }}>
          {flash.msg}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="empty-state">Geen inzendingen.</p>
      ) : (
        visible.map((s) => {
          const isNew = s.status === "NEW";
          return (
            <article key={s.id} className="panel" style={{ marginBottom: "1rem" }}>
              <div className="btn-row">
                <strong>{s.name}</strong>
                <a href={`mailto:${s.email}`}>{s.email}</a>
                {s.subject ? <span>· {s.subject}</span> : null}
                <span className="grow" />
                <span className={`badge ${isNew ? "badge-draft" : "badge-published"}`}>
                  {isNew ? "Nieuw" : "Afgehandeld"}
                </span>
                <span className="admin-sub">{formatDate(s.createdAt)}</span>
              </div>

              <p style={{ whiteSpace: "pre-wrap", marginTop: ".5rem" }}>{s.message}</p>

              <div className="btn-row" style={{ marginTop: ".75rem" }}>
                <button
                  type="button"
                  className="abtn abtn-secondary"
                  disabled={pending}
                  onClick={() => handleStatus(s.id, isNew ? "HANDLED" : "NEW")}
                >
                  {isNew ? "Markeer als afgehandeld" : "Markeer als nieuw"}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    className="abtn abtn-danger"
                    disabled={pending}
                    onClick={() => handleDelete(s.id)}
                  >
                    Verwijderen
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}
