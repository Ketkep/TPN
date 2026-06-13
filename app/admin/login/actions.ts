"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import {
  clearLoginFailures,
  isLoginRateLimited,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { canAccessAdmin } from "@/lib/permissions/roles";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export interface LoginResult {
  error?: string;
}

// Shared login used by both admin and public account login. `adminOnly`
// rejects accounts without admin access at the admin login screen.
export async function login(
  adminOnly: boolean,
  _prev: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  await assertSameOrigin();

  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  // Generic message — never reveal which part was wrong.
  const GENERIC = { error: "E-mail of wachtwoord onjuist." };
  if (!parsed.success) return GENERIC;

  const { email, password } = parsed.data;
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (await isLoginRateLimited(email, ip)) {
    return { error: "Te veel pogingen. Probeer het over 15 minuten opnieuw." };
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  const ok = user && user.status === "ACTIVE" && (await verifyPassword(password, user.passwordHash));

  if (!ok || !user) {
    await recordLoginFailure(email, ip);
    return GENERIC;
  }
  if (adminOnly && !canAccessAdmin(user.role)) {
    await recordLoginFailure(email, ip);
    return GENERIC;
  }

  await clearLoginFailures(email, ip);
  await createSession(user.id);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await logAudit({ userId: user.id, action: "LOGIN", entityType: "User", entityId: user.id });

  return {};
}

export async function adminLogin(prev: LoginResult | null, formData: FormData) {
  return login(true, prev, formData);
}
