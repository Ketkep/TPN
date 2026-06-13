"use client";

import { useEffect, useState } from "react";
import {
  listMedia,
  uploadMedia,
  updateMediaMeta,
  deleteMedia,
  MediaItem,
} from "@/lib/actions/media";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function MediaLibrary({ canDelete }: { canDelete: boolean }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [query, setQuery] = useState("");
  const [imagesOnly, setImagesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);

  const refresh = async (q = query, imgs = imagesOnly) => {
    setLoading(true);
    try {
      setItems(await listMedia(q, imgs));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh("", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setUploading(true);
    setFlash(null);
    try {
      const res = await uploadMedia(null, new FormData(form));
      if (res.ok) {
        form.reset();
        setFlash({ type: "success", msg: "Bestand geüpload." });
        await refresh();
      } else {
        setFlash({ type: "error", msg: res.error ?? "Upload mislukt." });
      }
    } finally {
      setUploading(false);
    }
  };

  const copyUrl = (url: string) => {
    const full = window.location.origin + url;
    navigator.clipboard?.writeText(full);
    setFlash({ type: "success", msg: "Publieke URL gekopieerd." });
  };

  const onDelete = async (item: MediaItem) => {
    if (!confirm(`"${item.originalName}" verwijderen?`)) return;
    const res = await deleteMedia(item.id);
    if (res.ok) {
      setFlash({ type: "success", msg: "Verwijderd." });
      await refresh();
    } else {
      setFlash({ type: "error", msg: res.error ?? "Verwijderen mislukt." });
    }
  };

  return (
    <>
      {flash && <p className={`flash flash-${flash.type}`}>{flash.msg}</p>}

      <form className="panel" onSubmit={onUpload}>
        <div className="panel-section-title">
          <h2>Media uploaden</h2>
        </div>
        <div className="field">
          <input className="input" type="file" name="file" accept=".jpg,.jpeg,.png,.webp,.pdf" required />
          <p className="help">Toegestaan: jpg, jpeg, png, webp, pdf — max 10 MB.</p>
        </div>
        <div className="field">
          <label>Alt-tekst (voor afbeeldingen)</label>
          <input className="input" type="text" name="alt" placeholder="Beschrijf de afbeelding" />
        </div>
        <button className="abtn abtn-primary" type="submit" disabled={uploading}>
          {uploading ? "Uploaden…" : "Uploaden"}
        </button>
      </form>

      <div className="toolbar">
        <input
          className="input grow"
          placeholder="Zoek op naam, titel of alt-tekst…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            refresh(e.target.value, imagesOnly);
          }}
        />
        <label style={{ display: "flex", gap: ".4rem", alignItems: "center", fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={imagesOnly}
            onChange={(e) => {
              setImagesOnly(e.target.checked);
              refresh(query, e.target.checked);
            }}
          />
          Alleen afbeeldingen
        </label>
      </div>

      {loading ? (
        <p className="empty-state">Laden…</p>
      ) : items.length === 0 ? (
        <p className="empty-state">Nog geen mediabestanden.</p>
      ) : (
        <div className="media-grid">
          {items.map((item) => (
            <div key={item.id} className="media-tile">
              <div className="thumb">
                {item.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt={item.alt} />
                ) : (
                  <span style={{ fontWeight: 700, color: "var(--text-muted)" }}>PDF</span>
                )}
              </div>
              <div className="meta">
                <strong title={item.originalName}>{item.originalName}</strong>
                {formatSize(item.size)} · {new Date(item.createdAt).toLocaleDateString("nl-NL")}
                {item.uploaderName ? ` · ${item.uploaderName}` : ""}
                <div className="btn-row" style={{ marginTop: ".4rem" }}>
                  <button className="abtn abtn-ghost" style={{ minHeight: 32, padding: ".3rem .6rem" }} onClick={() => copyUrl(item.url)}>
                    URL
                  </button>
                  <button className="abtn abtn-ghost" style={{ minHeight: 32, padding: ".3rem .6rem" }} onClick={() => setEditing(item)}>
                    Bewerken
                  </button>
                  {canDelete && (
                    <button className="abtn abtn-danger" style={{ minHeight: 32, padding: ".3rem .6rem" }} onClick={() => onDelete(item)}>
                      Verwijderen
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <EditModal
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            setFlash({ type: "success", msg: "Bijgewerkt." });
            await refresh();
          }}
        />
      )}
    </>
  );
}

function EditModal({
  item,
  onClose,
  onSaved,
}: {
  item: MediaItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [alt, setAlt] = useState(item.alt);
  const [title, setTitle] = useState(item.title ?? "");
  const [caption, setCaption] = useState(item.caption ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    const res = await updateMediaMeta({ id: item.id, alt, title, caption });
    setBusy(false);
    if (res.ok) onSaved();
    else setError(res.error ?? "Opslaan mislukt.");
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Media bewerken</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Sluiten">
            ✕
          </button>
        </div>
        {item.mimeType.startsWith("image/") && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt={alt} style={{ maxHeight: 180, borderRadius: 8, marginBottom: "1rem" }} />
        )}
        <div className="field">
          <label>Alt-tekst</label>
          <input className="input" value={alt} onChange={(e) => setAlt(e.target.value)} />
        </div>
        <div className="field">
          <label>Titel</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label>Bijschrift</label>
          <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>
        {error && <p className="flash flash-error">{error}</p>}
        <div className="btn-row">
          <button className="abtn abtn-primary" onClick={save} disabled={busy}>
            Opslaan
          </button>
          <button className="abtn abtn-ghost" onClick={onClose}>
            Annuleren
          </button>
        </div>
      </div>
    </div>
  );
}
