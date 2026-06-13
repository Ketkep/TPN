import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin and member-account areas are never indexed.
      disallow: ["/admin", "/account"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
