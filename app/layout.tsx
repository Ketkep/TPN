import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/cms/content";

// Root layout: sets the document language and loads the Manrope webfont by name
// (the stylesheet references "Manrope" directly), matching the original site.

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: {
      default: s.defaultMetaTitle,
      template: `%s — ${s.siteName}`,
    },
    description: s.defaultMetaDescription,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
