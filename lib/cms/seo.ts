import "server-only";
import type { Metadata } from "next";
import { getSettings } from "./content";

interface SeoFields {
  metaTitle?: string;
  metaDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

// Build Next metadata from a page's SEO fields, falling back to site-wide
// defaults from settings.
export async function buildMetadata(
  seo: SeoFields | undefined,
  canonicalPath: string,
): Promise<Metadata> {
  const s = await getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const title = seo?.metaTitle || s.defaultMetaTitle;
  const description = seo?.metaDescription || s.defaultMetaDescription;
  const ogTitle = seo?.ogTitle || title;
  const ogDescription = seo?.ogDescription || description;
  const ogImage = seo?.ogImage || s.defaultOgImage;
  const url = new URL(canonicalPath, base).toString();

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: s.siteName,
      locale: "nl_NL",
      type: "website",
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
  };
}
