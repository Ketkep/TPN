import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import BlogEditor from "@/components/admin/BlogEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nieuw bericht — Beheer" };

export default async function NewBlogPostPage() {
  const user = await requireAbility("blog.write.own");
  const categories = await prisma.blogCategory.findMany({ orderBy: { order: "asc" } });

  return (
    <>
      <div className="panel-section-title">
        <h1 className="admin-h1">Nieuw bericht</h1>
        <Link className="abtn abtn-ghost" href="/admin/blog">
          ← Terug naar overzicht
        </Link>
      </div>
      <BlogEditor
        canPublish={can(user, "blog.publish")}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          title: "",
          slug: "",
          excerpt: "",
          content: "",
          categoryId: "",
          tags: "",
          featuredImageId: "",
          featuredImageUrl: "",
          status: "DRAFT",
          metaTitle: "",
          metaDescription: "",
          ogTitle: "",
          ogDescription: "",
        }}
      />
    </>
  );
}
