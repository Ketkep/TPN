"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BLOCK_TYPES,
  newBlock,
  type Block,
  type BlockType,
} from "@/lib/cms/blocks";
import { updatePage, setPageStatus } from "@/lib/actions/freepages";
import MediaPicker from "./MediaPicker";
import type { MediaItem } from "@/lib/actions/media";

interface InitialData {
  id: string;
  title: string;
  slug: string;
  intro: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  blocks: Block[];
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  featuredImageId: string;
  featuredImageUrl: string;
  ogImageId: string;
  ogImageUrl: string;
}

// Target for the MediaPicker: which block field (or page image) to fill.
type PickerTarget =
  | { kind: "featured" }
  | { kind: "og" }
  | { kind: "block"; blockId: string };

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `b-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}

export default function BlockEditor({
  initial,
  canPublish,
}: {
  initial: InitialData;
  canPublish: boolean;
}) {
  const router = useRouter();

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [intro, setIntro] = useState(initial.intro);
  const [blocks, setBlocks] = useState<Block[]>(initial.blocks);
  const [metaTitle, setMetaTitle] = useState(initial.metaTitle);
  const [metaDescription, setMetaDescription] = useState(initial.metaDescription);
  const [ogTitle, setOgTitle] = useState(initial.ogTitle);
  const [ogDescription, setOgDescription] = useState(initial.ogDescription);
  const [featuredImageId, setFeaturedImageId] = useState(initial.featuredImageId);
  const [featuredImageUrl, setFeaturedImageUrl] = useState(initial.featuredImageUrl);
  const [ogImageId, setOgImageId] = useState(initial.ogImageId);
  const [ogImageUrl, setOgImageUrl] = useState(initial.ogImageUrl);

  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [picker, setPicker] = useState<PickerTarget | null>(null);

  const markDirty = () => {
    setDirty(true);
    setFlash(null);
  };

  // ---------- Block mutators ----------
  const updateBlock = (id: string, patch: Partial<Block>) => {
    setBlocks((bs) => bs.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)));
    markDirty();
  };
  const addBlock = (type: BlockType) => {
    setBlocks((bs) => [...bs, newBlock(type, genId())]);
    setAddOpen(false);
    markDirty();
  };
  const removeBlock = (id: string) => {
    if (!confirm("Dit blok verwijderen?")) return;
    setBlocks((bs) => bs.filter((b) => b.id !== id));
    markDirty();
  };
  const moveBlock = (id: string, dir: -1 | 1) => {
    setBlocks((bs) => {
      const i = bs.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= bs.length) return bs;
      const next = [...bs];
      const [m] = next.splice(i, 1);
      next.splice(j, 0, m);
      return next;
    });
    markDirty();
  };

  // ---------- Save / status ----------
  const buildPayload = () => ({
    title,
    slug,
    intro,
    blocks,
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    featuredImageId: featuredImageId || null,
    ogImageId: ogImageId || null,
  });

  const save = async (): Promise<boolean> => {
    const res = await updatePage(initial.id, buildPayload());
    if (res.ok) {
      setDirty(false);
      setFlash({ type: "success", msg: "Concept opgeslagen." });
      router.refresh();
      return true;
    }
    setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
    return false;
  };

  const run = async (fn: () => Promise<boolean>) => {
    setBusy(true);
    setFlash(null);
    try {
      await fn();
    } catch {
      setFlash({ type: "error", msg: "Er ging iets mis bij het opslaan." });
    } finally {
      setBusy(false);
    }
  };

  const onSaveDraft = () => run(save);

  const onPublish = () =>
    run(async () => {
      if (!(await save())) return false;
      const res = await setPageStatus(initial.id, "PUBLISHED");
      if (res.ok) {
        setFlash({ type: "success", msg: "Gepubliceerd — direct zichtbaar op de site." });
        router.refresh();
        return true;
      }
      setFlash({ type: "error", msg: res.error ?? "Publiceren mislukt." });
      return false;
    });

  const onArchive = () =>
    run(async () => {
      const res = await setPageStatus(initial.id, "ARCHIVED");
      if (res.ok) {
        setFlash({ type: "success", msg: "Pagina gearchiveerd." });
        router.refresh();
        return true;
      }
      setFlash({ type: "error", msg: res.error ?? "Archiveren mislukt." });
      return false;
    });

  const onPreview = () =>
    run(async () => {
      const ok = await save();
      if (ok) window.open(`/${slug}`, "_blank");
      return ok;
    });

  // ---------- MediaPicker handler ----------
  const onPickMedia = (item: MediaItem) => {
    if (!picker) return;
    if (picker.kind === "featured") {
      setFeaturedImageId(item.id);
      setFeaturedImageUrl(item.url);
    } else if (picker.kind === "og") {
      setOgImageId(item.id);
      setOgImageUrl(item.url);
    } else {
      // Block image field: store url + alt onto the block.
      updateBlock(picker.blockId, { url: item.url, alt: item.alt } as Partial<Block>);
    }
    markDirty();
    setPicker(null);
  };

  return (
    <>
      {flash && <p className={`flash flash-${flash.type}`}>{flash.msg}</p>}
      {dirty && <p className="flash flash-error">Je hebt niet-opgeslagen wijzigingen.</p>}

      {/* ---------- Page basics ---------- */}
      <div className="panel">
        <div className="panel-section-title">
          <h2>Pagina-instellingen</h2>
          <span className="badge badge-draft">{initial.status}</span>
        </div>
        <div className="field">
          <label>Titel</label>
          <input
            className="input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty();
            }}
          />
        </div>
        <div className="field">
          <label>Slug</label>
          <p className="help">De pagina is bereikbaar op /{slug || "…"}</p>
          <input
            className="input"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              markDirty();
            }}
          />
        </div>
        <div className="field">
          <label>Introtekst</label>
          <textarea
            className="textarea"
            value={intro}
            onChange={(e) => {
              setIntro(e.target.value);
              markDirty();
            }}
          />
        </div>
        <div className="field">
          <label>Uitgelichte afbeelding</label>
          <div className="btn-row">
            <button type="button" className="abtn abtn-ghost" onClick={() => setPicker({ kind: "featured" })}>
              Kies uit media
            </button>
            {featuredImageUrl && (
              <button
                type="button"
                className="abtn abtn-ghost"
                onClick={() => {
                  setFeaturedImageId("");
                  setFeaturedImageUrl("");
                  markDirty();
                }}
              >
                Verwijderen
              </button>
            )}
          </div>
          {featuredImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={featuredImageUrl} alt="" style={{ marginTop: ".5rem", maxHeight: 140, borderRadius: 8 }} />
          )}
        </div>
      </div>

      {/* ---------- Blocks ---------- */}
      <div className="panel">
        <div className="panel-section-title">
          <h2>Blokken</h2>
        </div>

        {blocks.length === 0 && <p className="empty-state">Nog geen blokken. Voeg er een toe.</p>}

        {blocks.map((block, i) => (
          <div className="repeater-item" key={block.id}>
            <div className="repeater-item-head">
              <strong>{BLOCK_TYPES.find((t) => t.type === block.type)?.label ?? block.type}</strong>
              <div className="repeater-tools">
                <button type="button" className="icon-btn" onClick={() => moveBlock(block.id, -1)} disabled={i === 0} aria-label="Omhoog">
                  ↑
                </button>
                <button type="button" className="icon-btn" onClick={() => moveBlock(block.id, 1)} disabled={i === blocks.length - 1} aria-label="Omlaag">
                  ↓
                </button>
                <button type="button" className="icon-btn" onClick={() => removeBlock(block.id)} aria-label="Verwijderen">
                  ✕
                </button>
              </div>
            </div>
            <BlockFields
              block={block}
              onChange={(patch) => updateBlock(block.id, patch)}
              onPickImage={() => setPicker({ kind: "block", blockId: block.id })}
            />
          </div>
        ))}

        <div style={{ position: "relative", marginTop: ".75rem" }}>
          <button type="button" className="abtn abtn-secondary" onClick={() => setAddOpen((o) => !o)}>
            + Blok toevoegen
          </button>
          {addOpen && (
            <div className="panel" style={{ marginTop: ".5rem" }}>
              <div className="btn-row" style={{ flexWrap: "wrap" }}>
                {BLOCK_TYPES.map((t) => (
                  <button key={t.type} type="button" className="abtn abtn-ghost" onClick={() => addBlock(t.type)}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ---------- SEO ---------- */}
      <div className="panel">
        <div className="panel-section-title">
          <h2>SEO</h2>
        </div>
        <div className="field">
          <label>Meta-titel</label>
          <input className="input" type="text" value={metaTitle} onChange={(e) => { setMetaTitle(e.target.value); markDirty(); }} />
        </div>
        <div className="field">
          <label>Meta-omschrijving</label>
          <textarea className="textarea" value={metaDescription} onChange={(e) => { setMetaDescription(e.target.value); markDirty(); }} />
        </div>
        <div className="field">
          <label>OG-titel</label>
          <input className="input" type="text" value={ogTitle} onChange={(e) => { setOgTitle(e.target.value); markDirty(); }} />
        </div>
        <div className="field">
          <label>OG-omschrijving</label>
          <textarea className="textarea" value={ogDescription} onChange={(e) => { setOgDescription(e.target.value); markDirty(); }} />
        </div>
        <div className="field">
          <label>OG-afbeelding</label>
          <div className="btn-row">
            <button type="button" className="abtn abtn-ghost" onClick={() => setPicker({ kind: "og" })}>
              Kies uit media
            </button>
            {ogImageUrl && (
              <button
                type="button"
                className="abtn abtn-ghost"
                onClick={() => {
                  setOgImageId("");
                  setOgImageUrl("");
                  markDirty();
                }}
              >
                Verwijderen
              </button>
            )}
          </div>
          {ogImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ogImageUrl} alt="" style={{ marginTop: ".5rem", maxHeight: 120, borderRadius: 8 }} />
          )}
        </div>
      </div>

      {/* ---------- Actions ---------- */}
      <div className="panel" style={{ position: "sticky", bottom: 0 }}>
        <div className="btn-row">
          <button className="abtn abtn-secondary" onClick={onSaveDraft} disabled={busy}>
            Concept opslaan
          </button>
          {canPublish && (
            <button className="abtn abtn-primary" onClick={onPublish} disabled={busy}>
              Publiceren
            </button>
          )}
          <button className="abtn abtn-ghost" onClick={onArchive} disabled={busy}>
            Archiveren
          </button>
          <button className="abtn abtn-ghost" onClick={onPreview} disabled={busy}>
            Voorbeeld bekijken
          </button>
        </div>
      </div>

      <MediaPicker open={picker !== null} onClose={() => setPicker(null)} onSelect={onPickMedia} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Per-type field editors
// ---------------------------------------------------------------------------

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" type="text" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function AreaField({ label, value, onChange, help }: { label: string; value: string; onChange: (v: string) => void; help?: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      {help && <p className="help">{help}</p>}
      <textarea className="textarea" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function BlockFields({
  block,
  onChange,
  onPickImage,
}: {
  block: Block;
  onChange: (patch: Partial<Block>) => void;
  onPickImage: () => void;
}) {
  switch (block.type) {
    case "richtext":
      return (
        <AreaField
          label="Tekst (Markdown)"
          value={block.markdown}
          onChange={(v) => onChange({ markdown: v } as Partial<Block>)}
          help="Ondersteunt Markdown: koppen, lijsten, links, vet/cursief."
        />
      );

    case "kop":
      return (
        <>
          <TextField label="Koptekst" value={block.text} onChange={(v) => onChange({ text: v } as Partial<Block>)} />
          <div className="field">
            <label>Niveau</label>
            <select
              className="input"
              value={block.level}
              onChange={(e) => onChange({ level: e.target.value as "h2" | "h3" } as Partial<Block>)}
            >
              <option value="h2">Kop (h2)</option>
              <option value="h3">Subkop (h3)</option>
            </select>
          </div>
        </>
      );

    case "afbeelding":
      return (
        <>
          <ImageField url={block.url} alt={block.alt} onPickImage={onPickImage} onChange={onChange} />
          <TextField label="Bijschrift (optioneel)" value={block.caption ?? ""} onChange={(v) => onChange({ caption: v } as Partial<Block>)} />
        </>
      );

    case "afbeelding-tekst":
      return (
        <>
          <ImageField url={block.url} alt={block.alt} onPickImage={onPickImage} onChange={onChange} />
          <AreaField label="Tekst (Markdown)" value={block.markdown} onChange={(v) => onChange({ markdown: v } as Partial<Block>)} />
          <div className="field">
            <label style={{ display: "flex", gap: ".4rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={block.imageRight ?? false}
                onChange={(e) => onChange({ imageRight: e.target.checked } as Partial<Block>)}
              />
              Afbeelding rechts tonen
            </label>
          </div>
        </>
      );

    case "quote":
      return (
        <>
          <AreaField label="Quote" value={block.text} onChange={(v) => onChange({ text: v } as Partial<Block>)} />
          <TextField label="Auteur (optioneel)" value={block.author ?? ""} onChange={(v) => onChange({ author: v } as Partial<Block>)} />
        </>
      );

    case "cta":
      return (
        <>
          <TextField label="Headline" value={block.headline} onChange={(v) => onChange({ headline: v } as Partial<Block>)} />
          <AreaField label="Tekst" value={block.text} onChange={(v) => onChange({ text: v } as Partial<Block>)} />
          <TextField label="Knop 1 — label" value={block.primaryLabel} onChange={(v) => onChange({ primaryLabel: v } as Partial<Block>)} />
          <TextField label="Knop 1 — URL" value={block.primaryUrl} onChange={(v) => onChange({ primaryUrl: v } as Partial<Block>)} />
          <TextField label="Knop 2 — label (optioneel)" value={block.secondaryLabel ?? ""} onChange={(v) => onChange({ secondaryLabel: v } as Partial<Block>)} />
          <TextField label="Knop 2 — URL (optioneel)" value={block.secondaryUrl ?? ""} onChange={(v) => onChange({ secondaryUrl: v } as Partial<Block>)} />
        </>
      );

    case "cards":
      return (
        <RepeaterField
          itemLabel="Kaart"
          items={block.items}
          empty={{ title: "", body: "", url: "" }}
          onChange={(items) => onChange({ items } as Partial<Block>)}
          renderItem={(item, set) => (
            <>
              <TextField label="Titel" value={item.title} onChange={(v) => set({ title: v })} />
              <AreaField label="Tekst" value={item.body} onChange={(v) => set({ body: v })} />
              <TextField label="URL (optioneel)" value={item.url ?? ""} onChange={(v) => set({ url: v })} />
            </>
          )}
        />
      );

    case "faq":
      return (
        <RepeaterField
          itemLabel="Vraag"
          items={block.items}
          empty={{ question: "", answer: "" }}
          onChange={(items) => onChange({ items } as Partial<Block>)}
          renderItem={(item, set) => (
            <>
              <TextField label="Vraag" value={item.question} onChange={(v) => set({ question: v })} />
              <AreaField label="Antwoord (Markdown)" value={item.answer} onChange={(v) => set({ answer: v })} />
            </>
          )}
        />
      );

    case "knoppen":
      return (
        <RepeaterField
          itemLabel="Knop"
          items={block.buttons}
          empty={{ label: "", url: "" }}
          onChange={(buttons) => onChange({ buttons } as Partial<Block>)}
          renderItem={(item, set) => (
            <>
              <TextField label="Label" value={item.label} onChange={(v) => set({ label: v })} />
              <TextField label="URL" value={item.url} onChange={(v) => set({ url: v })} />
            </>
          )}
        />
      );

    case "divider":
      return <p className="help">Een horizontale scheidingslijn. Geen instellingen.</p>;

    default:
      return null;
  }
}

function ImageField({
  url,
  alt,
  onPickImage,
  onChange,
}: {
  url: string;
  alt: string;
  onPickImage: () => void;
  onChange: (patch: Partial<Block>) => void;
}) {
  return (
    <div className="field">
      <label>Afbeelding</label>
      <div className="btn-row">
        <button type="button" className="abtn abtn-ghost" onClick={onPickImage}>
          Kies uit media
        </button>
      </div>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} style={{ marginTop: ".5rem", maxHeight: 120, borderRadius: 8 }} />
      )}
      <div className="field" style={{ marginTop: ".5rem" }}>
        <label>Alt-tekst</label>
        <input className="input" type="text" value={alt} onChange={(e) => onChange({ alt: e.target.value } as Partial<Block>)} />
      </div>
    </div>
  );
}

// Generic list editor for the inner item arrays of cards/faq/knoppen blocks.
function RepeaterField<T extends Record<string, unknown>>({
  itemLabel,
  items,
  empty,
  onChange,
  renderItem,
}: {
  itemLabel: string;
  items: T[];
  empty: T;
  onChange: (items: T[]) => void;
  renderItem: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const setItem = (index: number, patch: Partial<T>) => {
    onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  };
  const move = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    const [m] = next.splice(index, 1);
    next.splice(j, 0, m);
    onChange(next);
  };
  return (
    <div className="field">
      {items.map((item, i) => (
        <div className="repeater-item" key={i}>
          <div className="repeater-item-head">
            <strong>
              {itemLabel} {i + 1}
            </strong>
            <div className="repeater-tools">
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Omhoog">
                ↑
              </button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Omlaag">
                ↓
              </button>
              <button type="button" className="icon-btn" onClick={() => onChange(items.filter((_, idx) => idx !== i))} aria-label="Verwijderen">
                ✕
              </button>
            </div>
          </div>
          {renderItem(item, (patch) => setItem(i, patch))}
        </div>
      ))}
      <button type="button" className="abtn abtn-ghost" onClick={() => onChange([...items, { ...empty }])}>
        + {itemLabel} toevoegen
      </button>
    </div>
  );
}
