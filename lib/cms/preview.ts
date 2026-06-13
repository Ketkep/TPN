import "server-only";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";

// A fixed page is shown in preview (draft) mode only when ?preview=1 is present
// AND the current user is allowed to edit content. Anonymous visitors can never
// see drafts, even via a direct URL.
export async function resolvePreview(
  searchParams: Record<string, string | string[] | undefined> | undefined,
): Promise<boolean> {
  const flag = searchParams?.preview;
  const wants = flag === "1" || flag === "true";
  if (!wants) return false;
  const user = await getCurrentUser();
  return can(user, "content.edit");
}
