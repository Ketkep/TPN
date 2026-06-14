import type { MetadataRoute } from "next";
import { prisma, isDatabaseConfigured } from "@/lib/db";

// Rendered on request (never prerendered at build) so it does not require a
// live database during `next build`.
export const dynamic = "force-dynamic";

// Sitemap of all publicly reachable, published content: the fixed pages, the
// published free pages and the published blog posts. If the database is
// unreachable we still return a valid sitemap with just the static routes,
// so this route can never break the build or the site.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const url = (path: string) => new URL(path, base).toString();

  const fixed = ["/", "/waarom-tpn", "/standpunten", "/onze-koers", "/doe-mee", "/contact"];
  const entries: MetadataRoute.Sitemap = fixed.map((p) => ({
    url: url(p),
    changeFrequency: "monthly",
    priority: p === "/" ? 1 : 0.7,
  }));

  if (!isDatabaseConfigured()) return entries;

  try {
    const [pages, posts] = await Promise.all([
      prisma.page.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true, publishedAt: true },
      }),
    ]);

    for (const p of pages) {
      entries.push({ url: url(`/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.5 });
    }
    if (posts.length > 0) {
      entries.push({ url: url("/nieuws"), changeFrequency: "weekly", priority: 0.6 });
      for (const post of posts) {
        entries.push({
          url: url(`/nieuws/${post.slug}`),
          lastModified: post.publishedAt ?? post.updatedAt,
          changeFrequency: "monthly",
          priority: 0.5,
        });
      }
    }
  } catch {
    // Database unreachable (e.g. during build without DATABASE_URL): return the
    // static routes only — a valid, minimal sitemap.
  }

  return entries;
}
