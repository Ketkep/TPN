import type { Metadata } from "next";
import { getPageContent } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { WaaromData } from "@/lib/cms/pages";
import { Icon } from "@/components/public/Icon";
import { CtaBlock } from "@/components/public/CtaBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<WaaromData>("waarom-tpn");
  return buildMetadata(data.seo, "/waarom-tpn");
}

export default async function WaaromPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview = await resolvePreview(await searchParams);
  const { hero, breuken, voorwie, cta } = await getPageContent<WaaromData>("waarom-tpn", { preview });

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">{hero.kicker}</span>
          <h1 id="page-title">{hero.title}</h1>
          <p>{hero.intro1}</p>
          <p>{hero.intro2}</p>
        </div>
      </section>

      {breuken.visible !== false && (
        <section className="section" aria-labelledby="anders-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{breuken.kicker}</span>
              <h2 id="anders-title">{breuken.title}</h2>
            </div>
            <div className="card-grid card-grid-3">
              {breuken.cards.map((card, i) => (
                <article key={i} className={`card reveal${i % 3 === 1 ? " reveal-d1" : i % 3 === 2 ? " reveal-d2" : ""}`}>
                  <div className="card-icon">
                    <Icon name={card.icon} size={26} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {voorwie.visible !== false && (
        <section className="section section-cream grid-motif grid-motif-light" aria-labelledby="voorwie-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{voorwie.kicker}</span>
              <h2 id="voorwie-title">{voorwie.title}</h2>
              <p className="lead">{voorwie.lead}</p>
            </div>
            <ul className="audience-chips reveal" aria-label="Voor wie TPN er is">
              {voorwie.chips.map((chip, i) => (
                <li key={i} className="audience-chip">
                  {chip.label}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {cta.visible !== false && (
        <CtaBlock headline={cta.headline} text={cta.text} primaryButton={cta.primaryButton} />
      )}
    </>
  );
}
