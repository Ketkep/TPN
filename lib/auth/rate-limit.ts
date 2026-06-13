import "server-only";
import { createHash } from "crypto";
import { prisma } from "@/lib/db";

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

function bucketKey(email: string, ip: string): string {
  return createHash("sha256")
    .update(`${email.toLowerCase()}|${ip}`)
    .digest("hex");
}

// Returns true if the login attempt is currently rate limited.
export async function isLoginRateLimited(
  email: string,
  ip: string,
): Promise<boolean> {
  const key = bucketKey(email, ip);
  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
  const count = await prisma.loginAttempt.count({
    where: { key, createdAt: { gte: since } },
  });
  return count >= MAX_ATTEMPTS;
}

export async function recordLoginFailure(email: string, ip: string): Promise<void> {
  await prisma.loginAttempt.create({ data: { key: bucketKey(email, ip) } });
}

export async function clearLoginFailures(email: string, ip: string): Promise<void> {
  await prisma.loginAttempt.deleteMany({ where: { key: bucketKey(email, ip) } });
}
