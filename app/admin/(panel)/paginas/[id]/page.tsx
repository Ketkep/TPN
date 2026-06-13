import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { prisma } from "@/lib/db";
import { blocksSchema, type Block } from "@/lib/cms/blocks";
import BlockEditor from "@/components/admin/BlockEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pagina bewerken — Beheer" };

export default async function EditFreePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAbility("content.edit");
  const { id } = await params;

  const page = await prisma.page.findUnique({
    where: { id },
    include: { featuredImage: { select: { url: true } } },
  });
  if (!page) notFound();

  // ogImage has no Prisma relation on Page; resolve its URL by id if set.
  let ogImageUrl = "";
  if (page.ogImageId) {
    const og = await prisma.mediaFile.findUnique({
      where: { id: page.ogImageId },
      select: { url: true },
    });
    ogImageUrl = og?.url ?? "";
  }

  let blocks: Block[] = [];
  try {
    const parsed = blocksSchema.safeParse(JSON.parse(page.blocksJson));
    if (parsed.success) blocks = parsed.data;
  } catch {
    /* leave empty */
  }

  return (
    <>
      <div className="panel-section-title">
        <h1 className="admin-h1">Pagina bewerken</h1>
        <Link className="abtn abtn-ghost" href="/admin/paginas">
          ← Terug naar pagina&apos;s
        </Link>
      </div>
      <BlockEditor
        canPublish={can(user, "content.publish")}
        initial={{
          id: page.id,
          title: page.title,
          slug: page.slug,
          intro: page.intro ?? "",
          status: page.status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
          blocks,
          metaTitle: page.metaTitle ?? "",
          metaDescription: page.metaDescription ?? "",
          ogTitle: page.ogTitle ?? "",
          ogDescription: page.ogDescription ?? "",
          featuredImageId: page.featuredImageId ?? "",
          featuredImageUrl: page.featuredImage?.url ?? "",
          ogImageId: page.ogImageId ?? "",
          ogImageUrl,
        }}
      />
    </>
  );
}
