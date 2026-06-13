import { requireAbility } from "@/lib/auth/session";
import { ICON_KEYS } from "@/components/public/Icon";
import ThemeEditor from "@/components/admin/ThemeEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nieuw thema — Beheer" };

export default async function NewThemePage() {
  await requireAbility("content.edit");
  return (
    <>
      <h1 className="admin-h1">Nieuw thema</h1>
      <p className="admin-sub">Maak een nieuw standpunt-thema aan. Voorstellen voeg je toe na het aanmaken.</p>
      <ThemeEditor
        iconOptions={ICON_KEYS}
        initial={{ name: "", slug: "", summary: "", icon: ICON_KEYS[0], problem: "", direction: "", notWant: "", active: true }}
      />
    </>
  );
}
