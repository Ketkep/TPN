import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { ICON_KEYS } from "@/components/public/Icon";
import ThemeEditor from "@/components/admin/ThemeEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Thema bewerken — Beheer" };

export default async function EditThemePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAbility("content.edit");
  const { id } = await params;
  const theme = await prisma.policyTheme.findUnique({
    where: { id },
    include: { proposals: { orderBy: { order: "asc" } } },
  });
  if (!theme) notFound();

  return (
    <>
      <div className="panel-section-title">
        <h1 className="admin-h1">Thema bewerken</h1>
        <Link className="abtn abtn-ghost" href="/admin/standpunten">
          ← Terug naar overzicht
        </Link>
      </div>
      <ThemeEditor
        iconOptions={ICON_KEYS}
        initial={{
          id: theme.id,
          name: theme.name,
          slug: theme.slug,
          summary: theme.summary,
          icon: theme.icon,
          problem: theme.problem,
          direction: theme.direction,
          notWant: theme.notWant,
          active: theme.active,
        }}
        proposals={theme.proposals.map((p) => ({
          id: p.id,
          title: p.title,
          body: p.body,
          term: p.term as "SHORT" | "LONG",
        }))}
      />
    </>
  );
}
