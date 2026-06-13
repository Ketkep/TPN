"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  destroySession,
  getCurrentUser,
  requireAccount,
} from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/audit";
import { getSettings } from "@/lib/cms/content";
import { login, LoginResult } from "@/app/admin/login/actions";

// Result shape for the small mutating sub-forms in the account area.
export interface ActionResult {
  ok?: boolean;
  error?: string;
}

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

// Public account login — reuses the shared login action without the admin gate.
export async function accountLogin(
  prev: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  return login(false, prev, formData);
}

export async function accountLogout(): Promise<void> {
  const user = await getCurrentUser();
  if (user) {
    await logAudit({
      userId: user.id,
      action: "LOGOUT",
      entityType: "User",
      entityId: user.id,
    });
  }
  await destroySession();
  redirect("/account/login");
}

// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------

const registerSchema = z.object({
  name: z.string().trim().min(1, "Vul je naam in."),
  email: z.string().trim().email("Ongeldig e-mailadres."),
  password: z.string().min(8, "Wachtwoord moet minimaal 8 tekens zijn."),
});

export async function register(
  prev: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  await assertSameOrigin();

  const settings = await getSettings();
  if (!settings.allowRegistration) {
    return { error: "Registratie is momenteel gesloten." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Controleer de ingevulde gegevens." };
  }

  const { name, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Generic message — never reveal more than necessary.
    return { error: "E-mailadres is al in gebruik." };
  }

  const passwordHash = await hashPassword(password);
  // New public accounts ALWAYS get role MEMBER and status ACTIVE.
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "MEMBER",
      status: "ACTIVE",
    },
  });

  await createSession(user.id);
  await logAudit({
    userId: user.id,
    action: "USER_CREATE",
    entityType: "User",
    entityId: user.id,
    description: "Public account registration",
  });

  // Empty result signals success; the client redirects to /account.
  return {};
}

// ---------------------------------------------------------------------------
// Profile changes
// ---------------------------------------------------------------------------

const nameSchema = z.object({
  name: z.string().trim().min(1, "Vul je naam in."),
});

export async function updateName(formData: FormData): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAccount();

  const parsed = nameSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ongeldige naam." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name },
  });
  await logAudit({
    userId: user.id,
    action: "USER_UPDATE",
    entityType: "User",
    entityId: user.id,
    description: "Name changed",
  });

  revalidatePath("/account");
  return { ok: true };
}

const passwordSchema = z.object({
  current: z.string().min(1, "Vul je huidige wachtwoord in."),
  next: z.string().min(8, "Nieuw wachtwoord moet minimaal 8 tekens zijn."),
});

export async function changePassword(formData: FormData): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAccount();

  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de gegevens." };
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.current, dbUser.passwordHash))) {
    return { ok: false, error: "Huidig wachtwoord onjuist." };
  }

  const passwordHash = await hashPassword(parsed.data.next);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });
  await logAudit({
    userId: user.id,
    action: "USER_UPDATE",
    entityType: "User",
    entityId: user.id,
    description: "Password changed",
  });

  revalidatePath("/account");
  return { ok: true };
}

const emailSchema = z.object({
  email: z.string().trim().email("Ongeldig e-mailadres."),
  password: z.string().min(1, "Vul je wachtwoord in."),
});

export async function changeEmail(formData: FormData): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAccount();

  const parsed = emailSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de gegevens." };
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.password, dbUser.passwordHash))) {
    return { ok: false, error: "Wachtwoord onjuist." };
  }

  const email = parsed.data.email.toLowerCase();
  if (email !== dbUser.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) {
      return { ok: false, error: "E-mailadres is al in gebruik." };
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { email },
  });
  await logAudit({
    userId: user.id,
    action: "USER_UPDATE",
    entityType: "User",
    entityId: user.id,
    description: "Email changed",
  });

  revalidatePath("/account");
  return { ok: true };
}

const deleteSchema = z.object({
  password: z.string().min(1, "Vul je wachtwoord in."),
});

export async function deleteAccount(formData: FormData): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAccount();

  const parsed = deleteSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Vul je wachtwoord in." };
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.password, dbUser.passwordHash))) {
    return { ok: false, error: "Wachtwoord onjuist." };
  }

  await logAudit({
    userId: user.id,
    action: "USER_DELETE",
    entityType: "User",
    entityId: user.id,
    description: "Account self-deletion",
  });
  // Sessions cascade on user delete.
  await prisma.user.delete({ where: { id: user.id } });
  await destroySession();
  redirect("/");
}
