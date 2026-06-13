import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import NavEditor from "@/components/admin/NavEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Navigatie — Beheer" };

export default async function NavigatiePage() {
  await requireAbility("content.edit");

  const items = await prisma.navigationItem.findMany({
    orderBy: [{ location: "asc" }, { order: "asc" }],
  });

  const data = items.map((item) => ({
    id: item.id,
    label: item.label,
    url: item.url,
    location: item.location,
    order: item.order,
    active: item.active,
    openInNew: item.openInNew,
    isButton: item.isButton,
  }));

  return (
    <>
      <h1 className="admin-h1">Navigatie</h1>
      <p className="admin-sub">
        Beheer de header- en footernavigatie. De website laadt de navigatie hieruit.
      </p>
      <NavEditor items={data} />
    </>
  );
}
