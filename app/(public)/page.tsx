import type { Metadata } from "next";
import { getPageContent } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { HomeData } from "@/lib/cms/pages";
import { Icon, ArrowIcon } from "@/components/public/Icon";
import { SmartLink } from "@/components/public/SmartLink";
import { CtaBlock } from "@/components/public/CtaBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<HomeData>("home");
  return buildMetadata(data.seo, "/");
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const preview = await resolvePreview(sp);
  const data = await getPageContent<HomeData>("home", { preview });
  const { hero, kernpunten, statement, teasers, cta } = data;

  return (
    <>
      {/* Hero */}
      <section className="hero grid-motif" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <h1 id="hero-title">{hero.title}</h1>
            <p className="hero-sub">{hero.subtitle}</p>
            <p className="hero-body">{hero.intro}</p>
            <div className="hero-ctas">
              {hero.primaryButton?.label && (
                <SmartLink className="btn btn-primary" href={hero.primaryButton.url}>
                  {hero.primaryButton.label}
                </SmartLink>
              )}
              {hero.secondaryButton?.label && (
                <SmartLink className="btn btn-ghost-dark" href={hero.secondaryButton.url}>
                  {hero.secondaryButton.label}
                </SmartLink>
              )}
            </div>
            <p className="hero-tagline">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16 8 13.5 13.5 8 16 10.5 10.5 16 8" />
              </svg>
              {hero.tagline}
            </p>
          </div>

          <div
            className="compass-panel"
            aria-label="De vijf hoofdthema's van TPN rond een kompas: veiligheid, zorg, werk, onderwijs en toekomst"
            role="img"
          >
            <div className="compass-stage">
              <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
                <circle cx="200" cy="200" r="178" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
                <circle cx="200" cy="200" r="140" stroke="rgba(255,255,255,.18)" strokeWidth="1" />
                <circle cx="200" cy="200" r="100" stroke="rgba(228,117,11,.4)" strokeWidth="1" strokeDasharray="3 7" />
                <g stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round">
                  <line x1="200" y1="60" x2="200" y2="74" />
                  <line x1="200" y1="326" x2="200" y2="340" />
                  <line x1="60" y1="200" x2="74" y2="200" />
                  <line x1="326" y1="200" x2="340" y2="200" />
                </g>
                <g stroke="rgba(255,255,255,.15)" strokeWidth="1.5" strokeLinecap="round">
                  <line x1="299" y1="101" x2="289" y2="111" />
                  <line x1="101" y1="101" x2="111" y2="111" />
                  <line x1="299" y1="299" x2="289" y2="289" />
                  <line x1="101" y1="299" x2="111" y2="289" />
                </g>
                <line x1="200" y1="90" x2="200" y2="310" stroke="rgba(255,255,255,.07)" strokeWidth="1" />
                <line x1="90" y1="200" x2="310" y2="200" stroke="rgba(255,255,255,.07)" strokeWidth="1" />
                <polygon points="200,118 216,200 200,232 184,200" fill="#E4750B" opacity=".95" />
                <polygon points="200,282 188,200 200,168 212,200" fill="rgba(255,255,255,.28)" />
                <circle cx="200" cy="200" r="11" fill="#01213C" stroke="#E4750B" strokeWidth="2.5" />
                <circle cx="200" cy="200" r="3.5" fill="#E4750B" />
                <text x="200" y="44" textAnchor="middle" fill="#E4750B" fontFamily="Manrope,system-ui,sans-serif" fontSize="20" fontWeight="800">
                  N
                </text>
              </svg>
              {hero.compassChips?.map((chip, i) => (
                <span key={i} className="compass-chip" style={{ left: chip.left, top: chip.top }}>
                  {chip.label}
                </span>
              ))}
            </div>
            <p className="compass-caption">{hero.compassCaption}</p>
          </div>
        </div>
      </section>

      {/* Kernpunten */}
      {kernpunten.visible !== false && (
        <section className="section" aria-labelledby="kernpunten-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{kernpunten.kicker}</span>
              <h2 id="kernpunten-title">{kernpunten.title}</h2>
              <p className="lead">{kernpunten.lead}</p>
            </div>
            <div className="card-grid card-grid-3">
              {kernpunten.cards.map((card, i) => (
                <article key={i} className={`card reveal${i % 3 === 1 ? " reveal-d1" : i % 3 === 2 ? " reveal-d2" : ""}`}>
                  <div className="card-icon">
                    <Icon name={card.icon} size={26} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  {card.link && (
                    <SmartLink className="card-link" href={card.link}>
                      Lees meer
                      <ArrowIcon />
                    </SmartLink>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Statement */}
      {statement.visible !== false && (
        <section className="section section-dark statement grid-motif" aria-labelledby="statement-title">
          <div className="container">
            <div className="reveal">
              <span className="kicker">{statement.kicker}</span>
              <h2 className="statement-title" id="statement-title">
                {statement.title} {statement.titleAccent && <span className="accent">{statement.titleAccent}</span>}
              </h2>
              <p className="statement-text">{statement.text}</p>
            </div>
            {statement.quote && (
              <blockquote className="statement-quote reveal reveal-d1">
                <p>&ldquo;{statement.quote}&rdquo;</p>
              </blockquote>
            )}
          </div>
        </section>
      )}

      {/* Teasers */}
      {teasers.visible !== false && (
        <section className="section section-cream grid-motif grid-motif-light" aria-labelledby="ontdek-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{teasers.kicker}</span>
              <h2 id="ontdek-title">{teasers.title}</h2>
            </div>
            <div className="card-grid card-grid-3">
              {teasers.cards.map((card, i) => (
                <SmartLink key={i} className={`card teaser-card reveal${i % 3 === 1 ? " reveal-d1" : i % 3 === 2 ? " reveal-d2" : ""}`} href={card.url}>
                  <h3>
                    {card.title}
                    <ArrowIcon size={18} />
                  </h3>
                  <p>{card.body}</p>
                </SmartLink>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Afsluitende CTA */}
      {cta.visible !== false && (
        <CtaBlock
          headline={cta.headline}
          text={cta.text}
          primaryButton={cta.primaryButton}
          secondaryButton={cta.secondaryButton}
          showRose
        />
      )}
    </>
  );
}
