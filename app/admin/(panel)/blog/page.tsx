import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import BlogList from "@/components/admin/BlogList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog — Beheer" };

export default async function BlogAdminPage() {
  const user = await requireAbility("blog.write.own");
  const canEditAny = can(user, "blog.write.any");

  const posts = await prisma.blogPost.findMany({
    // Authors who cannot edit any post only see their own.
    where: canEditAny ? undefined : { authorId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { author: { select: { name: true } }, category: { select: { name: true } } },
  });

  return (
    <>
      <div className="panel-section-title">
        <div>
          <h1 className="admin-h1">Blog &amp; nieuws</h1>
          <p className="admin-sub" style={{ marginBottom: 0 }}>
            Beheer nieuwsberichten en blogartikelen.
          </p>
        </div>
        <Link className="abtn abtn-primary" href="/admin/blog/nieuw">
          Nieuw bericht
        </Link>
      </div>
      <BlogList
        canPublish={can(user, "blog.publish")}
        canDelete={can(user, "content.delete")}
        canEditAny={canEditAny}
        posts={posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          status: p.status,
          authorName: p.author?.name ?? "—",
          categoryName: p.category?.name ?? null,
          publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
          updatedAt: p.updatedAt.toISOString(),
        }))}
      />
    </>
  );
}
