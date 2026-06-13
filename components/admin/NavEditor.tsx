"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createNavItem,
  updateNavItem,
  deleteNavItem,
  moveNavItem,
} from "@/lib/actions/navigation";

type NavLocation = "HEADER" | "FOOTER" | "BOTH";

export interface NavItem {
  id: string;
  label: string;
  url: string;
  location: string;
  order: number;
  active: boolean;
  openInNew: boolean;
  isButton: boolean;
}

type Flash = { type: "success" | "error"; msg: string } | null;

const GROUPS: { location: NavLocation; label: string }[] = [
  { location: "HEADER", label: "Header" },
  { location: "FOOTER", label: "Footer" },
  { location: "BOTH", label: "Beide" },
];

export default function NavEditor({ items }: { items: NavItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [flash, setFlash] = useState<Flash>(null);

  // New-item form state.
  const [draft, setDraft] = useState<{
    label: string;
    url: string;
    location: NavLocation;
    openInNew: boolean;
    isButton: boolean;
  }>({ label: "", url: "", location: "HEADER", openInNew: false, isButton: false });

  function done(result: { ok: boolean; error?: string }, successMsg: string) {
    if (result.ok) {
      setFlash({ type: "success", msg: successMsg });
      router.refresh();
    } else {
      setFlash({ type: "error", msg: result.error ?? "Er ging iets mis." });
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.label.trim() || !draft.url.trim()) {
      setFlash({ type: "error", msg: "Label en URL zijn verplicht." });
      return;
    }
    startTransition(async () => {
      const res = await createNavItem(draft);
      if (res.ok) {
        setDraft({ label: "", url: "", location: "HEADER", openInNew: false, isButton: false });
      }
      done(res, "Navigatie-item toegevoegd.");
    });
  }

  function handleMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const res = await moveNavItem(id, direction);
      done(res, "Volgorde aangepast.");
    });
  }

  function handleDelete(item: NavItem) {
    if (!confirm(`Navigatie-item "${item.label}" verwijderen?`)) return;
    startTransition(async () => {
      const res = await deleteNavItem(item.id);
      done(res, "Navigatie-item verwijderd.");
    });
  }

  return (
    <div>
      {flash && (
        <div className={flash.type === "success" ? "flash flash-success" : "flash flash-error"}>
          {flash.msg}
        </div>
      )}

      {GROUPS.map((group) => {
        const groupItems = items
          .filter((i) => i.location === group.location)
          .sort((a, b) => a.order - b.order);

        return (
          <div className="panel" key={group.location}>
            <h2>{group.label}</h2>
            {groupItems.length === 0 ? (
              <p className="empty-state">Nog geen items in deze navigatie.</p>
            ) : (
              <table className="atable">
                <thead>
                  <tr>
                    <th>Label</th>
                    <th>URL</th>
                    <th>In nieuw tabblad</th>
                    <th>Knop</th>
                    <th>Actief</th>
                    <th>Volgorde</th>
                    <th>Acties</th>
                  </tr>
                </thead>
                <tbody>
                  {groupItems.map((item, index) => (
                    <NavRow
                      key={item.id}
                      item={item}
                      isFirst={index === 0}
                      isLast={index === groupItems.length - 1}
                      busy={isPending}
                      onMove={handleMove}
                      onDelete={handleDelete}
                      onSaved={done}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}

      <div className="panel">
        <h2>Nieuw item toevoegen</h2>
        <form onSubmit={handleCreate}>
          <div className="toolbar">
            <div className="field grow">
              <label className="field">Label</label>
              <input
                className="input"
                value={draft.label}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                placeholder="Label"
              />
            </div>
            <div className="field grow">
              <label className="field">URL</label>
              <input
                className="input"
                value={draft.url}
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                placeholder="/voorbeeld"
              />
            </div>
            <div className="field">
              <label className="field">Locatie</label>
              <select
                className="select"
                value={draft.location}
                onChange={(e) =>
                  setDraft({ ...draft, location: e.target.value as NavLocation })
                }
              >
                <option value="HEADER">Header</option>
                <option value="FOOTER">Footer</option>
                <option value="BOTH">Beide</option>
              </select>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: "var(--space-3)" }}>
            <label>
              <input
                type="checkbox"
                checked={draft.openInNew}
                onChange={(e) => setDraft({ ...draft, openInNew: e.target.checked })}
              />{" "}
              Open in nieuw tabblad
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.isButton}
                onChange={(e) => setDraft({ ...draft, isButton: e.target.checked })}
              />{" "}
              Knop
            </label>
            <button type="submit" className="abtn abtn-primary" disabled={isPending}>
              Toevoegen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NavRow({
  item,
  isFirst,
  isLast,
  busy,
  onMove,
  onDelete,
  onSaved,
}: {
  item: NavItem;
  isFirst: boolean;
  isLast: boolean;
  busy: boolean;
  onMove: (id: string, direction: "up" | "down") => void;
  onDelete: (item: NavItem) => void;
  onSaved: (result: { ok: boolean; error?: string }, successMsg: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [row, setRow] = useState({
    label: item.label,
    url: item.url,
    openInNew: item.openInNew,
    isButton: item.isButton,
    active: item.active,
  });

  function handleSave() {
    startTransition(async () => {
      const res = await updateNavItem(item.id, {
        label: row.label,
        url: row.url,
        location: item.location as NavLocation,
        openInNew: row.openInNew,
        isButton: row.isButton,
        active: row.active,
      });
      onSaved(res, "Navigatie-item opgeslagen.");
    });
  }

  const disabled = busy || isPending;

  return (
    <tr>
      <td>
        <input
          className="input"
          value={row.label}
          onChange={(e) => setRow({ ...row, label: e.target.value })}
        />
      </td>
      <td>
        <input
          className="input"
          value={row.url}
          onChange={(e) => setRow({ ...row, url: e.target.value })}
        />
      </td>
      <td>
        <input
          type="checkbox"
          checked={row.openInNew}
          onChange={(e) => setRow({ ...row, openInNew: e.target.checked })}
          aria-label="Open in nieuw tabblad"
        />
      </td>
      <td>
        <input
          type="checkbox"
          checked={row.isButton}
          onChange={(e) => setRow({ ...row, isButton: e.target.checked })}
          aria-label="Knop"
        />
      </td>
      <td>
        <input
          type="checkbox"
          checked={row.active}
          onChange={(e) => setRow({ ...row, active: e.target.checked })}
          aria-label="Actief"
        />
      </td>
      <td>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(item.id, "up")}
          disabled={disabled || isFirst}
          aria-label="Omhoog"
          title="Omhoog"
        >
          ↑
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(item.id, "down")}
          disabled={disabled || isLast}
          aria-label="Omlaag"
          title="Omlaag"
        >
          ↓
        </button>
      </td>
      <td>
        <div className="btn-row">
          <button
            type="button"
            className="abtn abtn-primary"
            onClick={handleSave}
            disabled={disabled}
          >
            Opslaan
          </button>
          <button
            type="button"
            className="abtn abtn-danger"
            onClick={() => onDelete(item)}
            disabled={disabled}
          >
            Verwijderen
          </button>
        </div>
      </td>
    </tr>
  );
}
