import "server-only";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { buildPageSchema } from "./fields";
import { PAGE_DEFAULTS, PAGE_SPECS } from "./pages";
import { THEME_DEFAULTS } from "./standpunten-defaults";
import {
  NAV_DEFAULTS,
  SETTING_DEFAULTS,
  SettingKey,
} from "./site-defaults";

// ---------------------------------------------------------------------------
// Read helpers for the public site. Every helper falls back to the hardcoded
// defaults so the site renders correctly even with an empty database — and is
// wrapped in try/catch so a (temporarily) unreachable database never breaks the
// public site or the production build. This is the runtime side of the same
// "defaults always render" guarantee used during seeding.
// ---------------------------------------------------------------------------

// Returns the page content data for a fixed page. By default returns the
// PUBLISHED version; pass { preview: true } to return the DRAFT (for the
// secured admin preview). Falls back to PAGE_DEFAULTS when no row exists.
export async function getPageContent<T = unknown>(
  pageKey: string,
  opts: { preview?: boolean } = {},
): Promise<T> {
  const fallback = PAGE_DEFAULTS[pageKey];
  if (!PAGE_SPECS[pageKey]) return fallback as T;
  if (!isDatabaseConfigured()) return fallback as T;

  try {
    const row = await prisma.pageContent.findFirst({
      where: opts.preview
        ? { pageKey } // preview: prefer DRAFT, else PUBLISHED
        : { pageKey, status: "PUBLISHED" },
      // "DRAFT" sorts before "PUBLISHED", so preview prefers the draft row.
      orderBy: opts.preview ? { status: "asc" } : undefined,
    });

    if (!row) return fallback as T;

    const schema = buildPageSchema(PAGE_SPECS[pageKey]);
    const parsed = schema.safeParse(safeJson(row.dataJson));
    if (!parsed.success) return fallback as T;
    return parsed.data as T;
  } catch {
    return fallback as T;
  }
}

// Active themes ordered for the public standpunten page. Falls back to the
// default 8 themes (with proposals) when the database has none.
export async function getThemes() {
  if (isDatabaseConfigured()) {
    try {
      const themes = await prisma.policyTheme.findMany({
        where: { active: true },
        orderBy: { order: "asc" },
        include: { proposals: { orderBy: { order: "asc" } } },
      });
      if (themes.length > 0) return themes;
    } catch {
      // fall through to defaults
    }
  }

  // Fallback shape mirrors the Prisma include shape closely enough for render.
  return THEME_DEFAULTS.map((t, ti) => ({
    id: `default-${t.slug}`,
    slug: t.slug,
    name: t.name,
    summary: t.summary,
    icon: t.icon,
    problem: t.problem,
    direction: t.direction,
    notWant: t.notWant,
    order: ti,
    active: true,
    proposals: t.proposals.map((p, pi) => ({
      id: `default-${t.slug}-${pi}`,
      title: p.title,
      body: p.body,
      term: p.term,
      order: pi,
    })),
  }));
}

export interface NavItem {
  label: string;
  url: string;
  location: string;
  order: number;
  openInNew: boolean;
  isButton: boolean;
}

// Navigation for a location ("HEADER" or "FOOTER"), with fallback.
export async function getNavigation(location: "HEADER" | "FOOTER"): Promise<NavItem[]> {
  if (isDatabaseConfigured()) {
    try {
      const items = await prisma.navigationItem.findMany({
        where: {
          active: true,
          location: { in: [location, "BOTH"] },
        },
        orderBy: { order: "asc" },
      });
      if (items.length > 0) {
        return items.map((i) => ({
          label: i.label,
          url: i.url,
          location: i.location,
          order: i.order,
          openInNew: i.openInNew,
          isButton: i.isButton,
        }));
      }
    } catch {
      // fall through to defaults
    }
  }
  return NAV_DEFAULTS.filter(
    (n) => n.location === location || n.location === "BOTH",
  );
}

// Typed settings accessor with full fallback to SETTING_DEFAULTS.
export async function getSettings(): Promise<typeof SETTING_DEFAULTS> {
  const result = { ...SETTING_DEFAULTS } as Record<string, unknown>;
  if (!isDatabaseConfigured()) return result as typeof SETTING_DEFAULTS;
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    for (const key of Object.keys(SETTING_DEFAULTS) as SettingKey[]) {
      if (map.has(key)) {
        const raw = map.get(key)!;
        const def = SETTING_DEFAULTS[key];
        result[key] = typeof def === "boolean" ? raw === "true" : raw;
      }
    }
  } catch {
    // fall through to defaults
  }
  return result as typeof SETTING_DEFAULTS;
}

export async function getSetting<K extends SettingKey>(
  key: K,
): Promise<(typeof SETTING_DEFAULTS)[K]> {
  const all = await getSettings();
  return all[key];
}

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}
