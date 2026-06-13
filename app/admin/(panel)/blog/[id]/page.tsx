import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import BlogEditor from "@/components/admin/BlogEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bericht bewerken — Beheer" };

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAbility("blog.write.own");
  const { id } = await params;

  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: { featuredImage: { select: { url: true } } },
  });
  if (!post) notFound();

  // Authors may only edit their own posts; editors+ may edit any.
  if (!can(user, "blog.write.any") && post.authorId !== user.id) {
    redirect("/admin/geen-toegang");
  }

  const tags = (() => {
    try {
      const arr = JSON.parse(post.tagsJson) as unknown;
      return Array.isArray(arr) ? arr.join(", ") : "";
    } catch {
      return "";
    }
  })();

  const categories = await prisma.blogCategory.findMany({ orderBy: { order: "asc" } });

  return (
    <>
      <div className="panel-section-title">
        <h1 className="admin-h1">Bericht bewerken</h1>
        <Link className="abtn abtn-ghost" href="/admin/blog">
          ← Terug naar overzicht
        </Link>
      </div>
      <BlogEditor
        canPublish={can(user, "blog.publish")}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt ?? "",
          content: post.content,
          categoryId: post.categoryId ?? "",
          tags,
          featuredImageId: post.featuredImageId ?? "",
          featuredImageUrl: post.featuredImage?.url ?? "",
          status: post.status as "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED",
          metaTitle: post.metaTitle ?? "",
          metaDescription: post.metaDescription ?? "",
          ogTitle: post.ogTitle ?? "",
          ogDescription: post.ogDescription ?? "",
        }}
      />
    </>
  );
}
