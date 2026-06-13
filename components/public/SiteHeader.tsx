"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/cms/content";

// Header markup mirrors the original static site exactly; the mobile menu,
// scroll-shadow and active-link behaviour are handled here in React.

interface Props {
  items: NavItem[];
  logoText: string;
  brandSub: string;
}

export default function SiteHeader({ items, logoText, brandSub }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isCurrent = (url: string) => {
    if (url === "/") return pathname === "/";
    return pathname === url || pathname.startsWith(url + "/");
  };

  const linkItems = items.filter((i) => !i.isButton);
  const ctaItems = items.filter((i) => i.isButton);

  return (
    <header className={`site-header${scrolled ? " scrolled" : ""}`} id="siteHeader">
      <div className="container header-inner">
        <Link className="brand" href="/">
          <img className="brand-logo" src="/assets/logo.png" alt="TPN — Toekomst Plan Nederland" />
          <span className="brand-text" aria-hidden="true">
            <span className="brand-name">{logoText}</span>
            <br />
            <span className="brand-sub">{brandSub}</span>
          </span>
        </Link>
        <button
          className="menu-toggle"
          id="menuToggle"
          aria-expanded={open}
          aria-controls="mainNav"
          aria-label="Menu openen of sluiten"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg className="icon-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ display: "block" }}>
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          ) : (
            <svg className="icon-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          )}
        </button>
        <nav className={`main-nav${open ? " open" : ""}`} id="mainNav" aria-label="Hoofdnavigatie">
          <ul onClick={() => setOpen(false)}>
            {linkItems.map((item, i) => (
              <li key={`l-${i}`}>
                <NavLink item={item} current={isCurrent(item.url)} />
              </li>
            ))}
            {ctaItems.map((item, i) => (
              <li className="nav-cta" key={`c-${i}`}>
                <NavLink item={item} current={isCurrent(item.url)} button />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function NavLink({
  item,
  current,
  button,
}: {
  item: NavItem;
  current: boolean;
  button?: boolean;
}) {
  const className = button ? "btn btn-primary" : undefined;
  const ariaCurrent = current ? "page" : undefined;
  if (item.openInNew || /^https?:\/\//.test(item.url)) {
    return (
      <a className={className} href={item.url} target={item.openInNew ? "_blank" : undefined} rel={item.openInNew ? "noopener" : undefined} aria-current={ariaCurrent}>
        {item.label}
      </a>
    );
  }
  return (
    <Link className={className} href={item.url} aria-current={ariaCurrent}>
      {item.label}
    </Link>
  );
}
