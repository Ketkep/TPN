"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { hashPassword } from "@/lib/auth/password";
import { logAudit } from "@/lib/audit";
import {
  ROLES,
  ROLE_LABELS,
  Role,
  canAssignRole,
  canManageUser,
  isRole,
} from "@/lib/permissions/roles";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const ADMIN_PATH = "/admin/gebruikers";

// Count of currently active SUPER_ADMIN users; used to protect the last one.
async function activeSuperAdminCount(): Promise<number> {
  return prisma.user.count({
    where: { role: "SUPER_ADMIN", status: "ACTIVE" },
  });
}

const createSchema = z.object({
  name: z.string().trim().min(1, "Naam is verplicht."),
  email: z.string().trim().toLowerCase().email("Ongeldig e-mailadres."),
  password: z.string().min(8, "Wachtwoord moet minstens 8 tekens zijn."),
  role: z.enum(ROLES),
});

export async function createUser(input: unknown): Promise<ActionResult> {
  await assertSameOrigin();
  const actor = await requireAbility("users.manage");

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  const { name, email, password, role } = parsed.data;

  // The actor must be allowed to assign this role. We model the new user as a
  // fresh MEMBER target (lowest rank) so canAssignRole checks the admin's reach.
  const target = { id: "__new__", role: "MEMBER" as Role };
  if (!canAssignRole(actor, target, role)) {
    return { ok: false, error: "Je mag deze rol niet toewijzen." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "Er bestaat al een gebruiker met dit e-mailadres." };
  }

  const passwordHash = await hashPassword(password);
  const created = await prisma.user.create({
    data: { name, email, passwordHash, role, status: "ACTIVE" },
  });

  await logAudit({
    userId: actor.id,
    action: "USER_CREATE",
    entityType: "User",
    entityId: created.id,
    description: `Gebruiker aangemaakt: ${email} (${ROLE_LABELS[role]})`,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}

export async function updateUserRole(userId: string, role: string): Promise<ActionResult> {
  await assertSameOrigin();
  const actor = await requireAbility("users.manage");

  if (!isRole(role)) {
    return { ok: false, error: "Onbekende rol." };
  }
  const newRole: Role = role;

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    return { ok: false, error: "Gebruiker niet gevonden." };
  }

  if (!canManageUser(actor, target)) {
    return { ok: false, error: "Je mag deze gebruiker niet beheren." };
  }
  if (!canAssignRole(actor, target, newRole)) {
    return { ok: false, error: "Je mag deze rol niet toewijzen." };
  }

  // Protect the last active super admin from being demoted.
  if (target.role === "SUPER_ADMIN" && newRole !== "SUPER_ADMIN") {
    if ((await activeSuperAdminCount()) <= 1) {
      return { ok: false, error: "De laatste Super Admin kan niet worden gedegradeerd." };
    }
  }

  if (target.role === newRole) {
    return { ok: true };
  }

  await prisma.user.update({ where: { id: userId }, data: { role: newRole } });

  await logAudit({
    userId: actor.id,
    action: "ROLE_CHANGE",
    entityType: "User",
    entityId: userId,
    description: `Rol gewijzigd: ${target.email} van ${ROLE_LABELS[target.role as Role] ?? target.role} naar ${ROLE_LABELS[newRole]}`,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}

export async function setUserStatus(userId: string, status: string): Promise<ActionResult> {
  await assertSameOrigin();
  const actor = await requireAbility("users.manage");

  if (status !== "ACTIVE" && status !== "INACTIVE") {
    return { ok: false, error: "Ongeldige status." };
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    return { ok: false, error: "Gebruiker niet gevonden." };
  }

  if (!canManageUser(actor, target)) {
    return { ok: false, error: "Je mag deze gebruiker niet beheren." };
  }

  if (status === "INACTIVE") {
    if (target.id === actor.id) {
      return { ok: false, error: "Je kunt je eigen account niet deactiveren." };
    }
    // Protect the last active super admin from being deactivated.
    if (target.role === "SUPER_ADMIN" && (await activeSuperAdminCount()) <= 1) {
      return { ok: false, error: "De laatste Super Admin kan niet worden gedeactiveerd." };
    }
  }

  if (target.status === status) {
    return { ok: true };
  }

  await prisma.user.update({ where: { id: userId }, data: { status } });

  await logAudit({
    userId: actor.id,
    action: "USER_UPDATE",
    entityType: "User",
    entityId: userId,
    description: `Status gewijzigd: ${target.email} naar ${status === "ACTIVE" ? "Actief" : "Inactief"}`,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  await assertSameOrigin();
  const actor = await requireAbility("users.manage");

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    return { ok: false, error: "Gebruiker niet gevonden." };
  }

  if (target.id === actor.id) {
    return { ok: false, error: "Je kunt je eigen account niet verwijderen." };
  }

  if (!canManageUser(actor, target)) {
    return { ok: false, error: "Je mag deze gebruiker niet beheren." };
  }

  // Protect the last active super admin from deletion.
  if (target.role === "SUPER_ADMIN" && (await activeSuperAdminCount()) <= 1) {
    return { ok: false, error: "De laatste Super Admin kan niet worden verwijderd." };
  }

  await prisma.user.delete({ where: { id: userId } });

  await logAudit({
    userId: actor.id,
    action: "USER_DELETE",
    entityType: "User",
    entityId: userId,
    description: `Gebruiker verwijderd: ${target.email}`,
  });

  revalidatePath(ADMIN_PATH);
  return { ok: true };
}
