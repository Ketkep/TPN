import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/cms/seo";
import { blocksSchema } from "@/lib/cms/blocks";
import { Blocks } from "@/components/public/Blocks";

// Dynamic public route for free (block-based) pages. Static fixed routes such as
// /waarom-tpn, /standpunten, /contact, … live in sibling segment folders and
// always win over this [slug] catch-all in Next's route matching, so free pages
// can never shadow a fixed page. Reserved slugs are additionally blocked at
// creation time in lib/actions/freepages.ts.
export const dynamic = "force-dynamic";

async function loadPage(slug: string) {
  return prisma.page.findUnique({
    where: { slug },
    include: { featuredImage: { select: { url: true, alt: true } } },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page || page.status !== "PUBLISHED") return {};

  let ogImage = "";
  if (page.ogImageId) {
    const og = await prisma.mediaFile.findUnique({
      where: { id: page.ogImageId },
      select: { url: true },
    });
    ogImage = og?.url ?? "";
  }

  return buildMetadata(
    {
      metaTitle: page.metaTitle ?? undefined,
      metaDescription: page.metaDescription ?? undefined,
      ogTitle: page.ogTitle ?? undefined,
      ogDescription: page.ogDescription ?? undefined,
      ogImage: ogImage || undefined,
    },
    `/${slug}`,
  );
}

export default async function FreePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page || page.status !== "PUBLISHED") notFound();

  // Parse blocks defensively; on failure we still render the hero.
  let blocks: ReturnType<typeof blocksSchema.parse> = [];
  try {
    const parsed = blocksSchema.safeParse(JSON.parse(page.blocksJson));
    if (parsed.success) blocks = parsed.data;
  } catch {
    /* leave blocks empty */
  }

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <h1 id="page-title">{page.title}</h1>
          {page.intro && <p>{page.intro}</p>}
          {page.featuredImage?.url && (
            <figure style={{ marginTop: "var(--space-4)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={page.featuredImage.url}
                alt={page.featuredImage.alt}
                style={{ width: "100%", borderRadius: 12 }}
              />
            </figure>
          )}
        </div>
      </section>

      <Blocks blocks={blocks} />
    </>
  );
}
