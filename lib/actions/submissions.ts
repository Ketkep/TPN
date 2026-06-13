"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/audit";
import { can } from "@/lib/permissions/roles";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const ADMIN_PATH = "/admin/inzendingen";

type SubmissionStatus = "NEW" | "HANDLED";

export async function setSubmissionStatus(
  id: string,
  status: SubmissionStatus,
): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("admin.view");

  if (status !== "NEW" && status !== "HANDLED") {
    return { ok: false, error: "Ongeldige status." };
  }

  const existing = await prisma.formSubmission.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "Inzending niet gevonden." };
  }

  await prisma.formSubmission.update({ where: { id }, data: { status } });

  await logAudit({
    userId: user.id,
    action: "CONTENT_UPDATE",
    entityType: "FormSubmission",
    entityId: id,
    description: "Inzending status: " + status,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}

export async function deleteSubmission(id: string): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("admin.view");

  // Only Admin+ may delete submissions.
  if (!can(user, "content.delete")) {
    return { ok: false, error: "Je mag inzendingen niet verwijderen." };
  }

  const existing = await prisma.formSubmission.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "Inzending niet gevonden." };
  }

  await prisma.formSubmission.delete({ where: { id } });

  await logAudit({
    userId: user.id,
    action: "CONTENT_DELETE",
    entityType: "FormSubmission",
    entityId: id,
    description: "Inzending verwijderd van " + existing.email,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}
