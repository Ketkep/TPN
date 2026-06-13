"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPage } from "@/lib/actions/freepages";

// Minimal create form: title (required), optional slug + intro. On success the
// editor redirects to the new page's block editor.
export default function NewPageForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [intro, setIntro] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await createPage({ title, slug: slug || undefined, intro: intro || undefined });
      if (res.ok && res.id) {
        router.push(`/admin/paginas/${res.id}`);
      } else {
        setError(res.error ?? "Er ging iets mis.");
        setBusy(false);
      }
    } catch {
      setError("Er ging iets mis bij het aanmaken.");
      setBusy(false);
    }
  };

  return (
    <form className="panel" onSubmit={onSubmit}>
      {error && <p className="flash flash-error">{error}</p>}
      <div className="field">
        <label htmlFor="np-title">Titel</label>
        <input
          id="np-title"
          className="input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="np-slug">Slug (optioneel)</label>
        <p className="help">Laat leeg om automatisch af te leiden van de titel.</p>
        <input
          id="np-slug"
          className="input"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="bijv. ons-verhaal"
        />
      </div>
      <div className="field">
        <label htmlFor="np-intro">Introtekst (optioneel)</label>
        <textarea
          id="np-intro"
          className="textarea"
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
        />
      </div>
      <div className="btn-row">
        <button className="abtn abtn-primary" type="submit" disabled={busy || !title.trim()}>
          {busy ? "Aanmaken…" : "Pagina aanmaken"}
        </button>
      </div>
    </form>
  );
}
