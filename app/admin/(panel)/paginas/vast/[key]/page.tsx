import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import { PAGE_SPECS } from "@/lib/cms/pages";
import FixedPageEditor from "@/components/admin/FixedPageEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vaste pagina bewerken — Beheer" };

export default async function VastePaginaEditor({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  await requireAbility("content.edit");
  const { key } = await params;
  if (!(key in PAGE_SPECS)) notFound();

  return (
    <>
      <div className="panel-section-title">
        <Link className="abtn abtn-ghost" href="/admin/paginas">
          ← Terug naar pagina&apos;s
        </Link>
      </div>
      <FixedPageEditor pageKey={key} />
    </>
  );
}
