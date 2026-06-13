// Default navigation, settings and blog categories — mirror the current site
// and seed the database; navigation/settings also act as runtime fallbacks.

export interface NavDefault {
  label: string;
  url: string;
  location: "HEADER" | "FOOTER" | "BOTH";
  order: number;
  openInNew: boolean;
  isButton: boolean;
}

export const NAV_DEFAULTS: NavDefault[] = [
  // Header
  { label: "Home", url: "/", location: "HEADER", order: 0, openInNew: false, isButton: false },
  { label: "Waarom TPN", url: "/waarom-tpn", location: "HEADER", order: 1, openInNew: false, isButton: false },
  { label: "Standpunten", url: "/standpunten", location: "HEADER", order: 2, openInNew: false, isButton: false },
  { label: "Onze koers", url: "/onze-koers", location: "HEADER", order: 3, openInNew: false, isButton: false },
  { label: "Doe mee", url: "/doe-mee", location: "HEADER", order: 4, openInNew: false, isButton: false },
  { label: "Doe mee", url: "/doe-mee", location: "HEADER", order: 5, openInNew: false, isButton: true },
  // Footer
  { label: "Home", url: "/", location: "FOOTER", order: 0, openInNew: false, isButton: false },
  { label: "Waarom TPN", url: "/waarom-tpn", location: "FOOTER", order: 1, openInNew: false, isButton: false },
  { label: "Standpunten", url: "/standpunten", location: "FOOTER", order: 2, openInNew: false, isButton: false },
  { label: "Onze koers", url: "/onze-koers", location: "FOOTER", order: 3, openInNew: false, isButton: false },
  { label: "Doe mee", url: "/doe-mee", location: "FOOTER", order: 4, openInNew: false, isButton: false },
  { label: "Contact", url: "/contact", location: "FOOTER", order: 5, openInNew: false, isButton: false },
];

// Typed site settings with their defaults. Stored as string/JSON in SiteSetting.
export const SETTING_DEFAULTS = {
  siteName: "TPN | Toekomst Plan Nederland",
  siteSubtitle: "Toekomst Plan Nederland",
  siteDescription:
    "Een realistisch plan voor een veiliger, eerlijker en sterker Nederland.",
  logoText: "TPN",
  brandSub: "Toekomst Plan Nederland",
  faviconUrl: "",
  defaultMetaTitle: "TPN | Toekomst Plan Nederland",
  defaultMetaDescription:
    "TPN | Toekomst Plan Nederland — een realistisch plan voor een veiliger, eerlijker en sterker Nederland.",
  defaultOgImage: "",
  instagramHandle: "@toekomstplannederland",
  instagramUrl: "https://www.instagram.com/toekomstplannederland",
  contactEmail: "",
  footerTagline: "Politiek met een plan.",
  // Homepage / display toggles
  showBlogPreview: false,
  showRegistrationCta: false,
  // Security (Super Admin only)
  allowRegistration: false,
  maintenanceMode: false,
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;

export const BLOG_CATEGORY_DEFAULTS = [
  "Standpunten",
  "Nieuws",
  "Campagne",
  "Opinie",
  "Achtergrond",
  "Jongeren",
  "Zorg",
  "Veiligheid",
  "Migratie",
  "Economie",
  "Onderwijs",
  "Energie",
];
