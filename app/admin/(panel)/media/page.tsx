import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import MediaLibrary from "@/components/admin/MediaLibrary";

export const dynamic = "force-dynamic";
export const metadata = { title: "Media — Beheer" };

export default async function MediaPage() {
  const user = await requireAbility("media.upload");
  return (
    <>
      <h1 className="admin-h1">Medialibrary</h1>
      <p className="admin-sub">Upload en beheer afbeeldingen en documenten.</p>
      <MediaLibrary canDelete={can(user, "content.delete")} />
    </>
  );
}
