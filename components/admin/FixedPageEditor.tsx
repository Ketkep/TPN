import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { buildPageSchema } from "@/lib/cms/fields";
import { PAGE_DEFAULTS, PAGE_PUBLIC_PATH, PAGE_SPECS } from "@/lib/cms/pages";
import PageEditor from "./PageEditor";

// Server component that loads the working (draft) content for a fixed page and
// renders the section editor. Reused by /admin/homepage and the page hub.
export default async function FixedPageEditor({ pageKey }: { pageKey: string }) {
  const user = await requireAbility("content.edit");
  const spec = PAGE_SPECS[pageKey];
  const def = PAGE_DEFAULTS[pageKey] as Record<string, unknown>;
  if (!spec) return <p className="empty-state">Onbekende pagina.</p>;

  const draftRow = await prisma.pageContent.findFirst({
    where: { pageKey, status: "DRAFT" },
  });
  const schema = buildPageSchema(spec);

  let initial = def;
  if (draftRow) {
    try {
      const parsed = schema.safeParse(JSON.parse(draftRow.dataJson));
      if (parsed.success) initial = parsed.data as Record<string, unknown>;
    } catch {
      /* fall back to defaults */
    }
  }

  return (
    <>
      <h1 className="admin-h1">{spec.label} bewerken</h1>
      <p className="admin-sub">
        Wijzig de inhoud per sectie. Concept opslaan houdt wijzigingen privé;
        publiceren maakt ze direct zichtbaar op de site.
      </p>
      <PageEditor
        spec={spec}
        initialData={initial}
        defaultData={def}
        canPublish={can(user, "content.publish")}
        previewPath={PAGE_PUBLIC_PATH[pageKey] ?? "/"}
      />
    </>
  );
}
