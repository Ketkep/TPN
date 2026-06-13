import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

// Sitemap of all publicly reachable, published content: the fixed pages, the
// published free pages and the published blog posts.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const url = (path: string) => new URL(path, base).toString();

  const fixed = ["/", "/waarom-tpn", "/standpunten", "/onze-koers", "/doe-mee", "/contact"];
  const entries: MetadataRoute.Sitemap = fixed.map((p) => ({
    url: url(p),
    changeFrequency: "monthly",
    priority: p === "/" ? 1 : 0.7,
  }));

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

  return entries;
}
