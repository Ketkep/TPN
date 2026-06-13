import type { Metadata } from "next";
import { getPageContent } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { KoersData } from "@/lib/cms/pages";
import { Icon } from "@/components/public/Icon";
import { CtaBlock } from "@/components/public/CtaBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<KoersData>("onze-koers");
  return buildMetadata(data.seo, "/onze-koers");
}

export default async function KoersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview = await resolvePreview(await searchParams);
  const { hero, principes, werkwijze, quote, cta } = await getPageContent<KoersData>("onze-koers", { preview });

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">{hero.kicker}</span>
          <h1 id="page-title">{hero.title}</h1>
          <p>{hero.intro}</p>
        </div>
      </section>

      {principes.visible !== false && (
        <section className="section" aria-labelledby="principes-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{principes.kicker}</span>
              <h2 id="principes-title">{principes.title}</h2>
            </div>
            <div className="principles">
              {principes.items.map((item, i) => (
                <article key={i} className={`principle reveal${i % 3 === 1 ? " reveal-d1" : i % 3 === 2 ? " reveal-d2" : ""}`}>
                  <div className="principle-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {werkwijze.visible !== false && (
        <section className="section section-cream grid-motif grid-motif-light" aria-labelledby="werkwijze-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{werkwijze.kicker}</span>
              <h2 id="werkwijze-title">{werkwijze.title}</h2>
            </div>
            <div className="card-grid card-grid-3">
              {werkwijze.cards.map((card, i) => (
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

      {quote.visible !== false && (
        <section className="section" aria-label="Uitgelichte quote">
          <div className="container">
            <blockquote className="quote-light reveal">
              <p>&ldquo;{quote.text}&rdquo;</p>
            </blockquote>
          </div>
        </section>
      )}

      {cta.visible !== false && (
        <CtaBlock headline={cta.headline} text={cta.text} primaryButton={cta.primaryButton} />
      )}
    </>
  );
}
