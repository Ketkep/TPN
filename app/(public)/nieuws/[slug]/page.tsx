import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/cms/seo";
import { renderMarkdown } from "@/lib/markdown";

export const dynamic = "force-dynamic";

function formatDate(date: Date): string {
  return date.toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Load a published post with the relations needed for rendering + SEO.
async function getPost(slug: string) {
  return prisma.blogPost.findUnique({
    where: { slug },
    include: {
      author: { select: { name: true } },
      category: { select: { name: true } },
      featuredImage: { select: { url: true, alt: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post || post.status !== "PUBLISHED") {
    return { title: "Niet gevonden" };
  }
  return buildMetadata(
    {
      metaTitle: post.metaTitle ?? post.title,
      metaDescription: post.metaDescription ?? post.excerpt ?? undefined,
      ogTitle: post.ogTitle ?? undefined,
      ogDescription: post.ogDescription ?? undefined,
      ogImage: post.featuredImage?.url ?? undefined,
    },
    `/nieuws/${post.slug}`,
  );
}

export default async function NieuwsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  // Drafts and non-published posts must be unreachable, even by direct URL.
  if (!post || post.status !== "PUBLISHED") notFound();

  const html = renderMarkdown(post.content);

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          {post.category?.name && <span className="kicker">{post.category.name}</span>}
          <h1 id="page-title">{post.title}</h1>
          <p>
            {post.author?.name ?? "Redactie"}
            {post.publishedAt ? ` · ${formatDate(post.publishedAt)}` : ""}
            {` · ${post.readingMinutes} min lezen`}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 760 }}>
          {post.featuredImage?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.alt ?? ""}
              style={{
                width: "100%",
                borderRadius: "var(--radius)",
                marginBottom: "var(--space-5)",
              }}
            />
          )}
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </section>
    </>
  );
}
