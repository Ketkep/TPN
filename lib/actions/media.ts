"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAbility, requireAdmin } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { can } from "@/lib/permissions/roles";
import { storage } from "@/lib/uploads/storage";
import { checkUpload, normalizeFilename } from "@/lib/uploads/validate";
import { logAudit } from "@/lib/audit";

export interface MediaItem {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  alt: string;
  title: string | null;
  caption: string | null;
  uploaderName: string | null;
  createdAt: string;
}

export interface UploadResult {
  ok: boolean;
  error?: string;
  item?: MediaItem;
}

export async function uploadMedia(_prev: UploadResult | null, formData: FormData): Promise<UploadResult> {
  await assertSameOrigin();
  const user = await requireAbility("media.upload");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Geen bestand geselecteerd." };
  }

  const check = checkUpload(file.name, file.type, file.size);
  if (!check.ok) return { ok: false, error: check.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = normalizeFilename(file.name);
  const stored = await storage.save(buffer, safeName);

  const media = await prisma.mediaFile.create({
    data: {
      filename: stored.relativePath.split("/").pop()!,
      originalName: file.name.slice(0, 200),
      url: stored.url,
      mimeType: file.type,
      size: file.size,
      alt: String(formData.get("alt") ?? ""),
      title: (formData.get("title") as string) || null,
      uploaderId: user.id,
    },
  });

  await logAudit({ userId: user.id, action: "MEDIA_UPLOAD", entityType: "MediaFile", entityId: media.id, description: media.originalName });
  revalidatePath("/admin/media");

  return { ok: true, item: toItem(media, user.name) };
}

export async function listMedia(query = "", imagesOnly = false): Promise<MediaItem[]> {
  await requireAdmin();
  const rows = await prisma.mediaFile.findMany({
    where: {
      ...(query ? { OR: [{ originalName: { contains: query } }, { title: { contains: query } }, { alt: { contains: query } }] } : {}),
      ...(imagesOnly ? { mimeType: { startsWith: "image/" } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { uploader: true },
  });
  return rows.map((r) => toItem(r, r.uploader?.name ?? null));
}

const metaSchema = z.object({
  id: z.string(),
  alt: z.string().max(300).optional().default(""),
  title: z.string().max(200).optional().default(""),
  caption: z.string().max(500).optional().default(""),
});

export async function updateMediaMeta(input: z.input<typeof metaSchema>): Promise<{ ok: boolean; error?: string }> {
  await assertSameOrigin();
  const user = await requireAbility("media.upload");
  const parsed = metaSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Ongeldige invoer." };
  await prisma.mediaFile.update({
    where: { id: parsed.data.id },
    data: { alt: parsed.data.alt, title: parsed.data.title || null, caption: parsed.data.caption || null },
  });
  await logAudit({ userId: user.id, action: "CONTENT_UPDATE", entityType: "MediaFile", entityId: parsed.data.id, description: "Media bijgewerkt" });
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMedia(id: string): Promise<{ ok: boolean; error?: string }> {
  await assertSameOrigin();
  const user = await requireAdmin();
  if (!can(user, "content.delete")) return { ok: false, error: "Geen rechten om media te verwijderen." };

  const media = await prisma.mediaFile.findUnique({ where: { id } });
  if (!media) return { ok: false, error: "Bestand niet gevonden." };

  await storage.delete(media.url);
  await prisma.mediaFile.delete({ where: { id } });
  await logAudit({ userId: user.id, action: "MEDIA_DELETE", entityType: "MediaFile", entityId: id, description: media.originalName });
  revalidatePath("/admin/media");
  return { ok: true };
}

function toItem(m: {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
  alt: string;
  title: string | null;
  caption: string | null;
  createdAt: Date;
}, uploaderName: string | null): MediaItem {
  return {
    id: m.id,
    url: m.url,
    originalName: m.originalName,
    mimeType: m.mimeType,
    size: m.size,
    alt: m.alt,
    title: m.title,
    caption: m.caption,
    uploaderName,
    createdAt: m.createdAt.toISOString(),
  };
}
