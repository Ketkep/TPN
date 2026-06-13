"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { moveTheme, deleteTheme } from "@/lib/actions/themes";

interface ThemeRow {
  id: string;
  name: string;
  slug: string;
  summary: string;
  active: boolean;
  proposalCount: number;
}

export default function ThemesList({ themes, canDelete }: { themes: ThemeRow[]; canDelete: boolean }) {
  const router = useRouter();
  const [flash, setFlash] = useState<string | null>(null);

  const act = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await fn();
    if (!res.ok && res.error) setFlash(res.error);
    router.refresh();
  };

  return (
    <>
      {flash && <p className="flash flash-error">{flash}</p>}
      <div className="panel">
        <table className="atable">
          <thead>
            <tr>
              <th>Thema</th>
              <th>Slug</th>
              <th>Voorstellen</th>
              <th>Status</th>
              <th>Volgorde</th>
              <th>Acties</th>
            </tr>
          </thead>
          <tbody>
            {themes.map((t, i) => (
              <tr key={t.id}>
                <td>
                  <strong>{t.name}</strong>
                  <br />
                  <small style={{ color: "var(--text-muted)" }}>{t.summary}</small>
                </td>
                <td>#{t.slug}</td>
                <td>{t.proposalCount}</td>
                <td>
                  <span className={`badge ${t.active ? "badge-published" : "badge-archived"}`}>
                    {t.active ? "Actief" : "Inactief"}
                  </span>
                </td>
                <td>
                  <div className="repeater-tools">
                    <button className="icon-btn" disabled={i === 0} onClick={() => act(() => moveTheme(t.id, "up"))} aria-label="Omhoog">
                      ↑
                    </button>
                    <button className="icon-btn" disabled={i === themes.length - 1} onClick={() => act(() => moveTheme(t.id, "down"))} aria-label="Omlaag">
                      ↓
                    </button>
                  </div>
                </td>
                <td>
                  <div className="btn-row">
                    <Link className="abtn abtn-ghost" href={`/admin/standpunten/${t.id}`} style={{ minHeight: 32, padding: ".3rem .6rem" }}>
                      Bewerken
                    </Link>
                    {canDelete && (
                      <button
                        className="abtn abtn-danger"
                        style={{ minHeight: 32, padding: ".3rem .6rem" }}
                        onClick={() => {
                          if (confirm(`Thema "${t.name}" en alle voorstellen verwijderen?`)) act(() => deleteTheme(t.id));
                        }}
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
      </div>
    </>
  );
}
