import "server-only";
import { cookies, headers } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { Ability, can, canAccessAdmin, Role } from "@/lib/permissions/roles";

export const SESSION_COOKIE = "tpn_session";
const SESSION_TTL_DAYS = 30;

// We store only a hash of the session token in the database, so a database
// leak never exposes usable session tokens.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: string;
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  const hdrs = await headers();
  await prisma.session.create({
    data: {
      token: hashToken(token),
      userId,
      expiresAt,
      ipAddress: clientIp(hdrs),
      userAgent: hdrs.get("user-agent")?.slice(0, 512) ?? null,
    },
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session
      .deleteMany({ where: { token: hashToken(token) } })
      .catch(() => undefined);
  }
  jar.delete(SESSION_COOKIE);
}

// Returns the current user or null. Never throws.
export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token: hashToken(token) },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  const u = session.user;
  if (u.status !== "ACTIVE") return null;

  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role as Role,
    status: u.status,
  };
}

// Require an authenticated user with admin access; otherwise redirect.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!canAccessAdmin(user.role)) redirect("/admin/geen-toegang");
  return user;
}

// Require a specific ability; redirect to the no-access page if missing.
export async function requireAbility(ability: Ability): Promise<SessionUser> {
  const user = await requireAdmin();
  if (!can(user, ability)) redirect("/admin/geen-toegang");
  return user;
}

// Require an authenticated public account (any role), e.g. for /account.
export async function requireAccount(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");
  return user;
}

function clientIp(hdrs: Headers): string | null {
  const fwd = hdrs.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return hdrs.get("x-real-ip");
}

export { hashToken };
