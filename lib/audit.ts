import "server-only";
import { prisma } from "@/lib/db";

export type AuditAction =
  | "LOGIN"
  | "LOGOUT"
  | "CONTENT_CREATE"
  | "CONTENT_UPDATE"
  | "CONTENT_PUBLISH"
  | "CONTENT_ARCHIVE"
  | "CONTENT_DELETE"
  | "MEDIA_UPLOAD"
  | "MEDIA_DELETE"
  | "SETTINGS_UPDATE"
  | "ROLE_CHANGE"
  | "USER_CREATE"
  | "USER_UPDATE"
  | "USER_DELETE"
  | "NAV_UPDATE";

export async function logAudit(params: {
  userId?: string | null;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  description?: string;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        description: params.description,
      },
    });
  } catch {
    // Never let audit logging failures break a user-facing action.
  }
}
