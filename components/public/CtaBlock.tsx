import { SmartLink } from "./SmartLink";

interface Button {
  label: string;
  url: string;
}

// The closing call-to-action block shared by several pages. `showRose` renders
// the compass-rose used on the homepage CTA.
export function CtaBlock({
  headline,
  text,
  primaryButton,
  secondaryButton,
  showRose,
}: {
  headline: string;
  text: string;
  primaryButton?: Button;
  secondaryButton?: Button;
  showRose?: boolean;
}) {
  return (
    <section className="section section-dark cta-block grid-motif" aria-labelledby="cta-title">
      <div className="container cta-inner reveal">
        {showRose && (
          <svg className="compass-rose" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="29" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="20" stroke="rgba(228,117,11,.45)" strokeWidth="1" strokeDasharray="2 5" />
            <polygon points="32,12 37,32 32,40 27,32" fill="#E4750B" />
            <polygon points="32,52 28,32 32,24 36,32" fill="rgba(255,255,255,.3)" />
            <circle cx="32" cy="32" r="3.5" fill="#01213C" stroke="#E4750B" strokeWidth="1.5" />
          </svg>
        )}
        <h2 id="cta-title">{headline}</h2>
        <p>{text}</p>
        <div className="cta-btns">
          {primaryButton?.label && (
            <SmartLink className="btn btn-primary" href={primaryButton.url}>
              {primaryButton.label}
            </SmartLink>
          )}
          {secondaryButton?.label && (
            <SmartLink className="btn btn-ghost-dark" href={secondaryButton.url}>
              {secondaryButton.label}
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  );
}
