"use client";

import { useState, useTransition } from "react";
import { updateSettings } from "@/lib/actions/settings";
import type { SETTING_DEFAULTS } from "@/lib/cms/site-defaults";

type Settings = typeof SETTING_DEFAULTS;

// Text fields rendered in the "Algemeen" section. `textarea` marks multi-line.
const TEXT_FIELDS: { key: keyof Settings; label: string; textarea?: boolean }[] = [
  { key: "siteName", label: "Sitenaam" },
  { key: "siteSubtitle", label: "Ondertitel" },
  { key: "siteDescription", label: "Sitebeschrijving", textarea: true },
  { key: "logoText", label: "Logotekst" },
  { key: "brandSub", label: "Merk-subtitel" },
  { key: "faviconUrl", label: "Favicon-URL" },
  { key: "defaultMetaTitle", label: "Standaard meta-titel" },
  { key: "defaultMetaDescription", label: "Standaard meta-beschrijving", textarea: true },
  { key: "defaultOgImage", label: "Standaard OG-afbeelding" },
  { key: "instagramHandle", label: "Instagram-handle" },
  { key: "instagramUrl", label: "Instagram-URL" },
  { key: "contactEmail", label: "Contact-e-mailadres" },
  { key: "footerTagline", label: "Footer-slogan" },
];

export default function SettingsForm({
  settings,
  canDangerous,
}: {
  settings: Settings;
  canDangerous: boolean;
}) {
  const [values, setValues] = useState<Settings>(settings);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function setText(key: keyof Settings, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }
  function setBool(key: keyof Settings, checked: boolean) {
    setValues((v) => ({ ...v, [key]: checked }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFlash(null);
    startTransition(async () => {
      const res = await updateSettings({ ...values });
      if (res.ok) {
        setFlash({ type: "success", msg: "Instellingen opgeslagen." });
      } else {
        setFlash({ type: "error", msg: res.error ?? "Opslaan mislukt." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <section className="panel">
        <h2>Algemeen</h2>
        {TEXT_FIELDS.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            {f.textarea ? (
              <textarea
                className="textarea"
                id={f.key}
                name={f.key}
                value={values[f.key] as string}
                onChange={(e) => setText(f.key, e.target.value)}
              />
            ) : (
              <input
                className="input"
                id={f.key}
                name={f.key}
                type="text"
                value={values[f.key] as string}
                onChange={(e) => setText(f.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Homepage</h2>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={values.showBlogPreview}
              onChange={(e) => setBool("showBlogPreview", e.target.checked)}
            />{" "}
            Blog-preview op de homepage tonen
          </label>
        </div>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={values.showRegistrationCta}
              onChange={(e) => setBool("showRegistrationCta", e.target.checked)}
            />{" "}
            Registratie-CTA tonen
          </label>
        </div>
      </section>

      {canDangerous && (
        <section className="panel">
          <h2>Beveiliging</h2>
          <div className="field">
            <label>
              <input
                type="checkbox"
                checked={values.allowRegistration}
                onChange={(e) => setBool("allowRegistration", e.target.checked)}
              />{" "}
              Publieke registratie toestaan
            </label>
          </div>
          <div className="field">
            <label>
              <input
                type="checkbox"
                checked={values.maintenanceMode}
                onChange={(e) => setBool("maintenanceMode", e.target.checked)}
              />{" "}
              Onderhoudsmodus (admin blijft bereikbaar)
            </label>
          </div>
        </section>
      )}

      {flash && (
        <p className={flash.type === "success" ? "flash flash-success" : "flash flash-error"}>
          {flash.msg}
        </p>
      )}

      <div className="btn-row">
        <button className="abtn abtn-primary" type="submit" disabled={pending}>
          {pending ? "Bezig met opslaan…" : "Instellingen opslaan"}
        </button>
      </div>
    </form>
  );
}
