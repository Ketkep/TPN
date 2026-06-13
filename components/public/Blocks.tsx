import { renderMarkdown } from "@/lib/markdown";
import { SmartLink } from "./SmartLink";
import { CtaBlock } from "./CtaBlock";
import type { Block } from "@/lib/cms/blocks";

// Pure server component that renders the free-page block list in the public
// house style. Each block sits in its own `.section`/`.container` rhythm so the
// page reads consistently regardless of block order. renderMarkdown returns
// sanitized HTML, so dangerouslySetInnerHTML is safe here.
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block) => (
        <BlockView key={block.id} block={block} />
      ))}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "richtext":
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: 760 }}>
            <div dangerouslySetInnerHTML={{ __html: renderMarkdown(block.markdown) }} />
          </div>
        </section>
      );

    case "kop": {
      const Tag = block.level === "h3" ? "h3" : "h2";
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: 760 }}>
            <Tag>{block.text}</Tag>
          </div>
        </section>
      );
    }

    case "afbeelding":
      if (!block.url) return null;
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: 760 }}>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.url} alt={block.alt} style={{ width: "100%", borderRadius: 12 }} />
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          </div>
        </section>
      );

    case "afbeelding-tekst": {
      const img = block.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={block.url} alt={block.alt} style={{ width: "100%", borderRadius: 12 }} />
      ) : null;
      const text = <div dangerouslySetInnerHTML={{ __html: renderMarkdown(block.markdown) }} />;
      return (
        <section className="section">
          <div className="container">
            <div className="hero-grid">
              {block.imageRight ? (
                <>
                  {text}
                  {img}
                </>
              ) : (
                <>
                  {img}
                  {text}
                </>
              )}
            </div>
          </div>
        </section>
      );
    }

    case "quote":
      return (
        <section className="section" aria-label="Quote">
          <div className="container">
            <blockquote className="quote-light">
              <p>&ldquo;{block.text}&rdquo;</p>
              {block.author && (
                <p style={{ fontWeight: 600, marginTop: ".5rem" }}>— {block.author}</p>
              )}
            </blockquote>
          </div>
        </section>
      );

    case "cta":
      return (
        <CtaBlock
          headline={block.headline}
          text={block.text}
          primaryButton={
            block.primaryLabel ? { label: block.primaryLabel, url: block.primaryUrl } : undefined
          }
          secondaryButton={
            block.secondaryLabel
              ? { label: block.secondaryLabel, url: block.secondaryUrl ?? "" }
              : undefined
          }
        />
      );

    case "cards":
      if (block.items.length === 0) return null;
      return (
        <section className="section">
          <div className="container">
            <div className="card-grid card-grid-3">
              {block.items.map((item, i) => (
                <article key={i} className="card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  {item.url && (
                    <SmartLink className="card-link" href={item.url}>
                      Lees meer
                    </SmartLink>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      );

    case "faq":
      if (block.items.length === 0) return null;
      return (
        <section className="section" aria-label="Veelgestelde vragen">
          <div className="container" style={{ maxWidth: 820 }}>
            <div className="acc-list">
              {block.items.map((item, i) => {
                const open = i === 0;
                const btnId = `faq-${block.id}-btn-${i}`;
                const accId = `faq-${block.id}-panel-${i}`;
                return (
                  <div key={i} className={`acc${open ? " open" : ""}`}>
                    <h3 className="acc-heading">
                      <button className="acc-btn" aria-expanded={open} aria-controls={accId} id={btnId}>
                        <span className="acc-title">{item.question}</span>
                        <svg
                          className="acc-chevron"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </h3>
                    <div className="acc-panel" id={accId} role="region" aria-labelledby={btnId}>
                      <div
                        className="acc-inner"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(item.answer) }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );

    case "knoppen":
      if (block.buttons.length === 0) return null;
      return (
        <section className="section">
          <div className="container">
            <div className="cta-btns">
              {block.buttons.map((btn, i) => (
                <SmartLink
                  key={i}
                  className={`btn ${i === 0 ? "btn-primary" : "btn-secondary"}`}
                  href={btn.url}
                >
                  {btn.label}
                </SmartLink>
              ))}
            </div>
          </div>
        </section>
      );

    case "divider":
      return (
        <div className="container">
          <hr />
        </div>
      );

    default:
      return null;
  }
}
