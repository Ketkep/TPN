"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createTheme,
  updateTheme,
  createProposal,
  updateProposal,
  deleteProposal,
  moveProposal,
} from "@/lib/actions/themes";
import { slugify } from "@/lib/slug";

interface ThemeInit {
  id?: string;
  name: string;
  slug: string;
  summary: string;
  icon: string;
  problem: string;
  direction: string;
  notWant: string;
  active: boolean;
}

interface Proposal {
  id: string;
  title: string;
  body: string;
  term: "SHORT" | "LONG";
}

export default function ThemeEditor({
  initial,
  proposals = [],
  iconOptions,
}: {
  initial: ThemeInit;
  proposals?: Proposal[];
  iconOptions: string[];
}) {
  const router = useRouter();
  const [t, setT] = useState<ThemeInit>(initial);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const isNew = !initial.id;

  const set = (k: keyof ThemeInit, v: string | boolean) => setT((s) => ({ ...s, [k]: v }));

  const saveTheme = async () => {
    setBusy(true);
    setFlash(null);
    const payload = { ...t };
    const res = isNew ? await createTheme(payload) : await updateTheme(initial.id!, payload);
    setBusy(false);
    if (res.ok) {
      if (isNew && "id" in res && res.id) {
        router.push(`/admin/standpunten/${res.id}`);
        return;
      }
      setFlash({ type: "success", msg: "Thema opgeslagen." });
      router.refresh();
    } else {
      setFlash({ type: "error", msg: res.error ?? "Opslaan mislukt." });
    }
  };

  return (
    <>
      {flash && <p className={`flash flash-${flash.type}`}>{flash.msg}</p>}

      <div className="panel">
        <h2>Thema</h2>
        <div className="field">
          <label>Naam</label>
          <input
            className="input"
            value={t.name}
            onChange={(e) => {
              const name = e.target.value;
              setT((s) => ({ ...s, name, slug: isNew && !s.slug ? slugify(name) : s.slug }));
            }}
          />
        </div>
        <div className="field">
          <label>Slug / anker</label>
          <input className="input" value={t.slug} onChange={(e) => set("slug", e.target.value)} />
        </div>
        <div className="field">
          <label>Samenvattingszin</label>
          <input className="input" value={t.summary} onChange={(e) => set("summary", e.target.value)} />
        </div>
        <div className="field">
          <label>Icoon</label>
          <select className="select" value={t.icon} onChange={(e) => set("icon", e.target.value)}>
            {iconOptions.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Het probleem</label>
          <textarea className="textarea" value={t.problem} onChange={(e) => set("problem", e.target.value)} />
        </div>
        <div className="field">
          <label>Onze richting</label>
          <textarea className="textarea" value={t.direction} onChange={(e) => set("direction", e.target.value)} />
        </div>
        <div className="field">
          <label>Wat TPN hier niet wil</label>
          <textarea className="textarea" value={t.notWant} onChange={(e) => set("notWant", e.target.value)} />
        </div>
        <div className="field">
          <label style={{ display: "flex", gap: ".4rem", alignItems: "center" }}>
            <input type="checkbox" checked={t.active} onChange={(e) => set("active", e.target.checked)} />
            Actief (zichtbaar op de site)
          </label>
        </div>
        <button className="abtn abtn-primary" onClick={saveTheme} disabled={busy}>
          {isNew ? "Thema aanmaken" : "Thema opslaan"}
        </button>
      </div>

      {!isNew && <ProposalsManager themeId={initial.id!} proposals={proposals} />}
    </>
  );
}

function ProposalsManager({ themeId, proposals }: { themeId: string; proposals: Proposal[] }) {
  const router = useRouter();
  const [flash, setFlash] = useState<string | null>(null);
  const [newP, setNewP] = useState<{ title: string; body: string; term: "SHORT" | "LONG" }>({
    title: "",
    body: "",
    term: "SHORT",
  });

  const refresh = () => router.refresh();
  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await fn();
    if (!res.ok && res.error) setFlash(res.error);
    else setFlash(null);
    refresh();
  };

  return (
    <div className="panel">
      <h2>Voorstellen</h2>
      {flash && <p className="flash flash-error">{flash}</p>}

      {proposals.map((p, i) => (
        <ProposalRow key={p.id} p={p} index={i} count={proposals.length} run={run} />
      ))}

      <div className="repeater-item">
        <strong>Nieuw voorstel</strong>
        <div className="field" style={{ marginTop: ".5rem" }}>
          <label>Titel</label>
          <input className="input" value={newP.title} onChange={(e) => setNewP({ ...newP, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Toelichting</label>
          <textarea className="textarea" value={newP.body} onChange={(e) => setNewP({ ...newP, body: e.target.value })} />
        </div>
        <div className="field">
          <label>Termijn</label>
          <select className="select" value={newP.term} onChange={(e) => setNewP({ ...newP, term: e.target.value as "SHORT" | "LONG" })}>
            <option value="SHORT">Korte termijn</option>
            <option value="LONG">Lange termijn</option>
          </select>
        </div>
        <button
          className="abtn abtn-secondary"
          onClick={async () => {
            await run(() => createProposal(themeId, newP));
            setNewP({ title: "", body: "", term: "SHORT" });
          }}
        >
          Voorstel toevoegen
        </button>
      </div>
    </div>
  );
}

function ProposalRow({
  p,
  index,
  count,
  run,
}: {
  p: Proposal;
  index: number;
  count: number;
  run: (fn: () => Promise<{ ok: boolean; error?: string }>) => Promise<void>;
}) {
  const [draft, setDraft] = useState(p);
  return (
    <div className="repeater-item">
      <div className="repeater-item-head">
        <strong>Voorstel {index + 1}</strong>
        <div className="repeater-tools">
          <button className="icon-btn" disabled={index === 0} onClick={() => run(() => moveProposal(p.id, "up"))} aria-label="Omhoog">
            ↑
          </button>
          <button className="icon-btn" disabled={index === count - 1} onClick={() => run(() => moveProposal(p.id, "down"))} aria-label="Omlaag">
            ↓
          </button>
          <button className="icon-btn" onClick={() => confirm("Voorstel verwijderen?") && run(() => deleteProposal(p.id))} aria-label="Verwijderen">
            ✕
          </button>
        </div>
      </div>
      <div className="field">
        <label>Titel</label>
        <input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      </div>
      <div className="field">
        <label>Toelichting</label>
        <textarea className="textarea" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
      </div>
      <div className="field">
        <label>Termijn</label>
        <select className="select" value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value as "SHORT" | "LONG" })}>
          <option value="SHORT">Korte termijn</option>
          <option value="LONG">Lange termijn</option>
        </select>
      </div>
      <button className="abtn abtn-ghost" onClick={() => run(() => updateProposal(p.id, draft))}>
        Opslaan
      </button>
    </div>
  );
}
