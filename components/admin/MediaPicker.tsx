"use client";

import { useEffect, useRef, useState } from "react";
import { listMedia, uploadMedia, MediaItem } from "@/lib/actions/media";

// Reusable image picker: choose from the library or upload a new file. Returns
// the selected public URL via onSelect. The code is structured so a richer
// selector can replace the modal body without changing callers.
export default function MediaPicker({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = async (q = "") => {
    setLoading(true);
    try {
      setItems(await listMedia(q, true));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) refresh("");
  }, [open]);

  if (!open) return null;

  const onUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    setUploading(true);
    try {
      const res = await uploadMedia(null, fd);
      if (!res.ok) setError(res.error ?? "Upload mislukt.");
      else {
        form.reset();
        await refresh(query);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Media kiezen</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Sluiten">
            ✕
          </button>
        </div>

        <form onSubmit={onUpload} className="panel" style={{ background: "var(--tpn-cream)" }}>
          <div className="field" style={{ marginBottom: ".5rem" }}>
            <label>Nieuw bestand uploaden</label>
            <input ref={fileRef} className="input" type="file" name="file" accept=".jpg,.jpeg,.png,.webp,.pdf" required />
            <p className="help">jpg, jpeg, png, webp of pdf — max 10 MB.</p>
          </div>
          <div className="field" style={{ marginBottom: ".5rem" }}>
            <label>Alt-tekst</label>
            <input className="input" type="text" name="alt" placeholder="Beschrijf de afbeelding" />
          </div>
          <button className="abtn abtn-primary" type="submit" disabled={uploading}>
            {uploading ? "Uploaden…" : "Uploaden"}
          </button>
          {error && <p className="flash flash-error" style={{ marginTop: ".5rem" }}>{error}</p>}
        </form>

        <div className="toolbar">
          <input
            className="input grow"
            placeholder="Zoek media…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              refresh(e.target.value);
            }}
          />
        </div>

        {loading ? (
          <p className="empty-state">Laden…</p>
        ) : items.length === 0 ? (
          <p className="empty-state">Nog geen afbeeldingen in de bibliotheek.</p>
        ) : (
          <div className="media-grid">
            {items.map((item) => (
              <button key={item.id} type="button" className="media-tile" onClick={() => onSelect(item)}>
                <div className="thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.alt} />
                </div>
                <div className="meta">
                  <strong>{item.originalName}</strong>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
