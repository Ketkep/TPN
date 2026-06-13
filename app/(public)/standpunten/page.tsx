import type { Metadata } from "next";
import { getPageContent, getThemes } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { StandpuntenData } from "@/lib/cms/pages";
import { COMPASS_POSITIONS } from "@/lib/cms/standpunten-defaults";
import { Icon } from "@/components/public/Icon";
import { CtaBlock } from "@/components/public/CtaBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<StandpuntenData>("standpunten");
  return buildMetadata(data.seo, "/standpunten");
}

export default async function StandpuntenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview = await resolvePreview(await searchParams);
  const [{ hero, cta }, themes] = await Promise.all([
    getPageContent<StandpuntenData>("standpunten", { preview }),
    getThemes(),
  ]);

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">{hero.kicker}</span>
          <h1 id="page-title">{hero.title}</h1>
          <p>{hero.intro}</p>
        </div>
      </section>

      {/* Kompas-visual */}
      <section className="kompas-section" aria-label="Kies een thema via het kompas">
        <div className="container">
          <div className="kompas-wrap">
            <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
              <circle cx="200" cy="200" r="178" stroke="rgba(1,41,69,.12)" strokeWidth="1" />
              <circle cx="200" cy="200" r="140" stroke="rgba(1,41,69,.2)" strokeWidth="1" />
              <circle cx="200" cy="200" r="100" stroke="rgba(228,117,11,.45)" strokeWidth="1" strokeDasharray="3 7" />
              <g stroke="rgba(1,41,69,.4)" strokeWidth="2" strokeLinecap="round">
                <line x1="200" y1="60" x2="200" y2="74" />
                <line x1="200" y1="326" x2="200" y2="340" />
                <line x1="60" y1="200" x2="74" y2="200" />
                <line x1="326" y1="200" x2="340" y2="200" />
              </g>
              <g stroke="rgba(1,41,69,.2)" strokeWidth="1.5" strokeLinecap="round">
                <line x1="299" y1="101" x2="289" y2="111" />
                <line x1="101" y1="101" x2="111" y2="111" />
                <line x1="299" y1="299" x2="289" y2="289" />
                <line x1="101" y1="299" x2="111" y2="289" />
              </g>
              <line x1="200" y1="90" x2="200" y2="310" stroke="rgba(1,41,69,.08)" strokeWidth="1" />
              <line x1="90" y1="200" x2="310" y2="200" stroke="rgba(1,41,69,.08)" strokeWidth="1" />
              <polygon points="200,118 216,200 200,232 184,200" fill="#E4750B" opacity=".95" />
              <polygon points="200,282 188,200 200,168 212,200" fill="rgba(1,41,69,.3)" />
              <circle cx="200" cy="200" r="11" fill="#012945" stroke="#E4750B" strokeWidth="2.5" />
              <circle cx="200" cy="200" r="3.5" fill="#E4750B" />
            </svg>
            {themes.map((t, i) => {
              const pos = COMPASS_POSITIONS[i % COMPASS_POSITIONS.length];
              return (
                <a
                  key={t.id}
                  className="kompas-point"
                  href={`#${t.slug}`}
                  style={{ left: pos.left, top: pos.top }}
                  data-summary={t.summary}
                  title={t.summary}
                >
                  {t.name}
                </a>
              );
            })}
          </div>
          <p className="kompas-caption" id="kompasCaption">
            Kies een thema en spring direct naar onze richting en voorstellen.
          </p>

          {/* Mobiel: thema-tegels */}
          <nav className="thema-tegels" aria-label="Thema's">
            {themes.map((t) => (
              <a key={t.id} className="thema-tegel" href={`#${t.slug}`}>
                <Icon name={t.icon} size={24} />
                <strong>{t.name}</strong>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Zoekbalk */}
      <section className="section" style={{ paddingBlock: "1rem 2rem" }} aria-label="Zoeken in standpunten">
        <div className="container">
          <div className="search-bar">
            <label htmlFor="standpuntenZoek">Zoek in onze standpunten</label>
            <div className="search-input-wrap">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.5" y2="16.5" />
              </svg>
              <input className="search-input" type="search" id="standpuntenZoek" placeholder="Zoek in onze standpunten…" autoComplete="off" />
            </div>
            <p className="search-count" id="zoekTeller" aria-live="polite"></p>
          </div>
          <div className="search-empty" id="zoekLeeg">
            <h2>Geen voorstellen gevonden</h2>
            <p>Probeer een ander zoekwoord, of bekijk alle thema's opnieuw.</p>
            <button className="btn btn-secondary" id="zoekWissen" type="button">
              Wis zoekopdracht
            </button>
          </div>
        </div>
      </section>

      {/* Sticky sub-navigatie */}
      <nav className="subnav" aria-label="Thema-navigatie">
        <div className="container subnav-inner">
          {themes.map((t) => (
            <a key={t.id} href={`#${t.slug}`}>
              {t.name}
            </a>
          ))}
        </div>
      </nav>

      {/* Thema-secties */}
      {themes.map((theme) => (
        <section key={theme.id} className="thema" id={theme.slug} aria-labelledby={`${theme.slug}-title`}>
          <div className="container">
            <header className="thema-head">
              <div className="thema-icon">
                <Icon name={theme.icon} size={28} />
              </div>
              <div className="thema-head-text">
                <h2 id={`${theme.slug}-title`}>{theme.name}</h2>
                <p className="thema-summary">{theme.summary}</p>
              </div>
            </header>

            <div className="thema-blokken">
              <div className="thema-blok">
                <h3>Het probleem</h3>
                <p>{theme.problem}</p>
              </div>
              <div className="thema-blok thema-blok-richting">
                <h3>Onze richting</h3>
                <p>{theme.direction}</p>
              </div>
            </div>

            <h3 className="voorstellen-titel">Onze voorstellen</h3>
            <div className="acc-list">
              {theme.proposals.map((p, idx) => {
                const accId = `acc-${theme.slug}-${idx + 1}`;
                const btnId = `accbtn-${theme.slug}-${idx + 1}`;
                const open = idx === 0;
                return (
                  <div key={p.id} className={`acc${open ? " open" : ""}`}>
                    <h4 className="acc-heading">
                      <button className="acc-btn" aria-expanded={open} aria-controls={accId} id={btnId}>
                        <span className="acc-title">{p.title}</span>
                        <span className={`pill ${p.term === "SHORT" ? "pill-kort" : "pill-lang"}`}>
                          {p.term === "SHORT" ? "Korte termijn" : "Lange termijn"}
                        </span>
                        <svg className="acc-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </h4>
                    <div className="acc-panel" id={accId} role="region" aria-labelledby={btnId}>
                      <div className="acc-inner">
                        <p>{p.body}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="niet-wil">
              <h3>Wat TPN hier niet wil</h3>
              <p>{theme.notWant}</p>
            </aside>
          </div>
        </section>
      ))}

      {cta.visible !== false && (
        <CtaBlock headline={cta.headline} text={cta.text} primaryButton={cta.primaryButton} />
      )}
    </>
  );
}
