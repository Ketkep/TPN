import Link from "next/link";
import { getNavigation, getSettings } from "@/lib/cms/content";

// Footer mirrors the original markup; navigation + branding come from the CMS
// with fallback to defaults.
export default async function SiteFooter() {
  const [items, s] = await Promise.all([getNavigation("FOOTER"), getSettings()]);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="logo-badge">
              <img src="/assets/logo.png" alt="" />
            </span>
            <strong>{s.siteName}</strong>
            <p>{s.siteDescription}</p>
          </div>
          <nav aria-label="Footernavigatie">
            <h2 className="footer-title">Navigatie</h2>
            <ul className="footer-links">
              {items.map((item, i) => (
                <li key={i}>
                  {/^https?:\/\//.test(item.url) || item.openInNew ? (
                    <a href={item.url} target={item.openInNew ? "_blank" : undefined} rel={item.openInNew ? "noopener" : undefined}>
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.url}>{item.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="footer-title">Volg ons</h2>
            <ul className="footer-links">
              <li>
                <a href={s.instagramUrl} rel="noopener" target="_blank">
                  Instagram — {s.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {s.siteName}</span>
          <span>{s.footerTagline}</span>
        </div>
      </div>
    </footer>
  );
}
