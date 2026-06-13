import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import { getSettings } from "@/lib/cms/content";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instellingen — Beheer" };

export default async function InstellingenPage() {
  const user = await requireAbility("settings.general");
  const settings = await getSettings();

  return (
    <section>
      <h1 className="admin-h1">Instellingen</h1>
      <p className="admin-sub">
        Beheer de algemene site-instellingen, homepage-weergave en beveiliging.
      </p>
      <SettingsForm settings={settings} canDangerous={can(user, "settings.dangerous")} />
    </section>
  );
}
