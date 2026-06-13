import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/cms/seo";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ metaTitle: "Nieuws" }, "/nieuws");
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function NieuwsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  const [total, posts] = await Promise.all([
    prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        featuredImage: { select: { url: true, alt: true } },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Actueel</span>
          <h1 id="page-title">Nieuws</h1>
          <p>
            Het laatste nieuws, achtergronden en standpunten van de beweging. Blijf op de hoogte
            van waar we voor staan en wat we doen.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {posts.length === 0 ? (
            <p className="empty-state">Er zijn nog geen nieuwsberichten gepubliceerd.</p>
          ) : (
            <div className="card-grid card-grid-3">
              {posts.map((post) => (
                <Link key={post.id} className="card teaser-card reveal" href={`/nieuws/${post.slug}`}>
                  {post.featuredImage?.url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.featuredImage.url}
                      alt={post.featuredImage.alt ?? ""}
                      style={{
                        width: "100%",
                        height: 180,
                        objectFit: "cover",
                        borderRadius: 8,
                        marginBottom: "var(--space-3)",
                      }}
                    />
                  )}
                  {post.category?.name && <span className="kicker">{post.category.name}</span>}
                  <h3>{post.title}</h3>
                  {post.excerpt && <p>{post.excerpt}</p>}
                  {post.publishedAt && (
                    <p style={{ marginTop: "var(--space-2)", fontSize: ".85rem" }}>
                      {formatDate(post.publishedAt)}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Paginering"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "var(--space-6)",
                gap: "1rem",
              }}
            >
              {page > 1 ? (
                <Link className="btn btn-secondary" href={`/nieuws?page=${page - 1}`}>
                  ← Vorige
                </Link>
              ) : (
                <span />
              )}
              <span className="lead" style={{ margin: 0 }}>
                Pagina {page} van {totalPages}
              </span>
              {page < totalPages ? (
                <Link className="btn btn-secondary" href={`/nieuws?page=${page + 1}`}>
                  Volgende →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
