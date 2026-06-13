"use client";

import { useCallback, useState } from "react";
import type { FieldSpec, PageSpec, SectionSpec } from "@/lib/cms/fields";
import { savePageDraft, publishPage } from "@/lib/actions/pages";
import MediaPicker from "./MediaPicker";
import type { MediaItem } from "@/lib/actions/media";

type Path = (string | number)[];

// Immutable get/set on nested plain objects/arrays by path.
function getAt(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((acc, key) => {
    if (acc == null) return undefined;
    return (acc as Record<string | number, unknown>)[key];
  }, obj);
}
function setAt(obj: unknown, path: Path, value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (typeof head === "number") {
    const arr = Array.isArray(obj) ? [...obj] : [];
    arr[head] = setAt(arr[head], rest, value);
    return arr;
  }
  const o = { ...(obj as Record<string, unknown>) };
  o[head] = setAt(o[head], rest, value);
  return o;
}

function emptyForField(field: FieldSpec): unknown {
  switch (field.kind) {
    case "boolean":
      return true;
    case "group":
      return Object.fromEntries(field.fields.map((f) => [f.name, emptyForField(f)]));
    case "repeater":
      return [];
    default:
      return "";
  }
}

export default function PageEditor({
  spec,
  initialData,
  defaultData,
  canPublish,
  previewPath,
}: {
  spec: PageSpec;
  initialData: Record<string, unknown>;
  defaultData: Record<string, unknown>;
  canPublish: boolean;
  previewPath: string;
}) {
  const [data, setData] = useState<Record<string, unknown>>(initialData);
  const [dirty, setDirty] = useState(false);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState<{ path: Path } | null>(null);

  const update = useCallback((path: Path, value: unknown) => {
    setData((d) => setAt(d, path, value) as Record<string, unknown>);
    setDirty(true);
    setFlash(null);
  }, []);

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    setBusy(true);
    setFlash(null);
    try {
      const res = await fn();
      if (res.ok) {
        setFlash({ type: "success", msg: okMsg });
        setDirty(false);
      } else {
        setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
      }
    } catch {
      setFlash({ type: "error", msg: "Er ging iets mis bij het opslaan." });
    } finally {
      setBusy(false);
    }
  };

  const onSaveDraft = () => run(() => savePageDraft(spec.key, data), "Concept opgeslagen.");
  const onPublish = () => run(() => publishPage(spec.key, data), "Gepubliceerd — direct zichtbaar op de site.");
  const onPreview = async () => {
    await run(() => savePageDraft(spec.key, data), "Concept opgeslagen voor voorbeeld.");
    window.open(`${previewPath}?preview=1`, "_blank");
  };
  const onRestore = () => {
    if (confirm("Standaardcontent herstellen? Niet-opgeslagen wijzigingen gaan verloren.")) {
      setData(JSON.parse(JSON.stringify(defaultData)));
      setDirty(true);
      setFlash({ type: "success", msg: "Standaardcontent geladen. Opslaan of publiceren om te bewaren." });
    }
  };

  return (
    <>
      {flash && <p className={`flash flash-${flash.type}`}>{flash.msg}</p>}
      {dirty && <p className="flash flash-error">Je hebt niet-opgeslagen wijzigingen.</p>}

      {spec.sections.map((section) => (
        <SectionView
          key={section.name}
          section={section}
          data={data}
          update={update}
          openPicker={(path) => setPicker({ path })}
        />
      ))}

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
          <button className="abtn abtn-ghost" onClick={onPreview} disabled={busy}>
            Voorbeeld bekijken
          </button>
          <button className="abtn abtn-ghost" onClick={onRestore} disabled={busy} style={{ marginLeft: "auto" }}>
            Standaardcontent herstellen
          </button>
        </div>
      </div>

      <MediaPicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        onSelect={(item: MediaItem) => {
          if (picker) update(picker.path, item.url);
          setPicker(null);
        }}
      />
    </>
  );
}

function SectionView({
  section,
  data,
  update,
  openPicker,
}: {
  section: SectionSpec;
  data: Record<string, unknown>;
  update: (path: Path, value: unknown) => void;
  openPicker: (path: Path) => void;
}) {
  const base: Path = [section.name];
  const visible = getAt(data, [...base, "visible"]);
  return (
    <div className="panel">
      <div className="panel-section-title">
        <h2>{section.label}</h2>
        {section.toggleable && (
          <label style={{ display: "flex", gap: ".4rem", alignItems: "center", fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={visible !== false}
              onChange={(e) => update([...base, "visible"], e.target.checked)}
            />
            Sectie tonen op de site
          </label>
        )}
      </div>
      {section.fields.map((field) => (
        <FieldView key={field.name} field={field} path={[...base, field.name]} data={data} update={update} openPicker={openPicker} />
      ))}
    </div>
  );
}

function FieldView({
  field,
  path,
  data,
  update,
  openPicker,
}: {
  field: FieldSpec;
  path: Path;
  data: Record<string, unknown>;
  update: (path: Path, value: unknown) => void;
  openPicker: (path: Path) => void;
}) {
  const value = getAt(data, path);

  if (field.kind === "group") {
    return (
      <div className="repeater-item">
        <div className="repeater-item-head">
          <strong>{field.label}</strong>
        </div>
        {field.fields.map((f) => (
          <FieldView key={f.name} field={f} path={[...path, f.name]} data={data} update={update} openPicker={openPicker} />
        ))}
      </div>
    );
  }

  if (field.kind === "repeater") {
    const items = (Array.isArray(value) ? value : []) as unknown[];
    const move = (from: number, to: number) => {
      if (to < 0 || to >= items.length) return;
      const next = [...items];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      update(path, next);
    };
    return (
      <div className="field">
        <label>{field.label}</label>
        {items.map((_, i) => (
          <div className="repeater-item" key={i}>
            <div className="repeater-item-head">
              <strong>
                {field.itemLabel} {i + 1}
              </strong>
              <div className="repeater-tools">
                <button type="button" className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Omhoog">
                  ↑
                </button>
                <button type="button" className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label="Omlaag">
                  ↓
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => update(path, items.filter((__, idx) => idx !== i))}
                  aria-label="Verwijderen"
                >
                  ✕
                </button>
              </div>
            </div>
            {field.fields.map((f) => (
              <FieldView key={f.name} field={f} path={[...path, i, f.name]} data={data} update={update} openPicker={openPicker} />
            ))}
          </div>
        ))}
        <button
          type="button"
          className="abtn abtn-ghost"
          onClick={() =>
            update(path, [
              ...items,
              Object.fromEntries(field.fields.map((f) => [f.name, emptyForField(f)])),
            ])
          }
        >
          + {field.itemLabel} toevoegen
        </button>
      </div>
    );
  }

  if (field.kind === "boolean") {
    return (
      <div className="field">
        <label style={{ display: "flex", gap: ".4rem", alignItems: "center" }}>
          <input type="checkbox" checked={value !== false} onChange={(e) => update(path, e.target.checked)} />
          {field.label}
        </label>
      </div>
    );
  }

  if (field.kind === "image") {
    return (
      <div className="field">
        <label>{field.label}</label>
        <div className="btn-row">
          <input className="input grow" type="text" value={(value as string) ?? ""} onChange={(e) => update(path, e.target.value)} placeholder="/uploads/… of leeg laten" />
          <button type="button" className="abtn abtn-ghost" onClick={() => openPicker(path)}>
            Kies uit media
          </button>
        </div>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value as string} alt="" style={{ marginTop: ".5rem", maxHeight: 120, borderRadius: 8 }} />
        ) : null}
      </div>
    );
  }

  // text / textarea / url
  return (
    <div className="field">
      <label>{field.label}</label>
      {field.help && <p className="help">{field.help}</p>}
      {field.kind === "textarea" ? (
        <textarea className="textarea" value={(value as string) ?? ""} onChange={(e) => update(path, e.target.value)} />
      ) : (
        <input className="input" type="text" value={(value as string) ?? ""} onChange={(e) => update(path, e.target.value)} />
      )}
    </div>
  );
}
