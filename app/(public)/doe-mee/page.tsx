import type { Metadata } from "next";
import { getPageContent } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { DoeMeeData } from "@/lib/cms/pages";
import { Icon, ArrowIcon } from "@/components/public/Icon";
import { SmartLink } from "@/components/public/SmartLink";
import { CtaBlock } from "@/components/public/CtaBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<DoeMeeData>("doe-mee");
  return buildMetadata(data.seo, "/doe-mee");
}

export default async function DoeMeePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview = await resolvePreview(await searchParams);
  const { hero, acties, waarom, cta } = await getPageContent<DoeMeeData>("doe-mee", { preview });

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">{hero.kicker}</span>
          <h1 id="page-title">{hero.title}</h1>
          <p>{hero.intro}</p>
        </div>
      </section>

      {acties.visible !== false && (
        <section className="section" aria-labelledby="acties-title">
          <div className="container">
            <div className="section-head reveal">
              <span className="kicker">{acties.kicker}</span>
              <h2 id="acties-title">{acties.title}</h2>
            </div>
            <div className="card-grid card-grid-3">
              {acties.cards.map((card, i) => (
                <article key={i} className={`card reveal${i % 3 === 1 ? " reveal-d1" : i % 3 === 2 ? " reveal-d2" : ""}`}>
                  <div className="card-icon">
                    <Icon name={card.icon} size={26} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  {card.isShare ? (
                    <>
                      <button className="card-link js-share" type="button" data-feedback={`shareFeedback-${i}`}>
                        {card.linkLabel}
                        <ArrowIcon />
                      </button>
                      <p className="share-feedback" id={`shareFeedback-${i}`} role="status">
                        Link gekopieerd — deel het plan met anderen.
                      </p>
                    </>
                  ) : (
                    card.linkUrl && (
                      <SmartLink className="card-link" href={card.linkUrl}>
                        {card.linkLabel}
                        <ArrowIcon />
                      </SmartLink>
                    )
                  )}
                </article>
              ))}
            </div>
            {acties.instagramHandle && (
              <p className="join-handle reveal">
                <Icon name="instagram" size={20} />
                {acties.instagramHandle}
              </p>
            )}
          </div>
        </section>
      )}

      {waarom.visible !== false && (
        <section className="section section-cream grid-motif grid-motif-light" aria-labelledby="waarom-meedoen-title">
          <div className="container">
            <div className="section-head reveal" style={{ marginBottom: 0 }}>
              <span className="kicker">{waarom.kicker}</span>
              <h2 id="waarom-meedoen-title">{waarom.title}</h2>
              <p className="lead">{waarom.lead}</p>
            </div>
          </div>
        </section>
      )}

      {cta.visible !== false && (
        <CtaBlock
          headline={cta.headline}
          text={cta.text}
          primaryButton={cta.primaryButton}
          secondaryButton={cta.secondaryButton}
        />
      )}
    </>
  );
}
