"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { can } from "@/lib/permissions/roles";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { estimateReadingMinutes, renderMarkdown } from "@/lib/markdown";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const STATUSES = ["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"] as const;
type PostStatus = (typeof STATUSES)[number];

// Shared input schema for create/update. Tags arrive as a comma-separated
// string from the editor and are normalised into a JSON array on save.
const postSchema = z.object({
  title: z.string().trim().min(1, "Titel is verplicht."),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().optional(),
  content: z.string().default(""),
  categoryId: z.string().trim().optional(),
  tags: z.string().default(""),
  featuredImageId: z.string().trim().optional(),
  status: z.enum(STATUSES),
  metaTitle: z.string().trim().optional(),
  metaDescription: z.string().trim().optional(),
  ogTitle: z.string().trim().optional(),
  ogDescription: z.string().trim().optional(),
});

export type PostInput = z.input<typeof postSchema>;

function revalidate(slug?: string) {
  revalidatePath("/nieuws");
  revalidatePath("/admin/blog");
  if (slug) revalidatePath("/nieuws/" + slug);
}

// Build a unique slug from the title, appending -2, -3 … on clash.
async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || "bericht";
  let candidate = root;
  let n = 1;
  // Loop until we find a slug not used by another post.
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const clash = await prisma.blogPost.findFirst({
      where: { slug: candidate, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
      select: { id: true },
    });
    if (!clash) return candidate;
    n += 1;
    candidate = `${root}-${n}`;
  }
}

function tagsToJson(tags: string): string {
  const arr = tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return JSON.stringify(arr);
}

// Authors (blog.write.own but not blog.write.any/publish) may never publish.
// REVIEW is the highest status they can set; PUBLISHED is downgraded to REVIEW.
function clampStatusForActor(
  status: PostStatus,
  canPublish: boolean,
): PostStatus {
  if (canPublish) return status;
  if (status === "PUBLISHED") return "REVIEW";
  if (status === "ARCHIVED") return "REVIEW";
  return status;
}

export async function createPost(
  input: PostInput,
): Promise<ActionResult & { id?: string }> {
  await assertSameOrigin();
  const user = await requireAbility("blog.write.own");
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  const data = parsed.data;

  const canPublish = can(user, "blog.publish");
  const status = clampStatusForActor(data.status, canPublish);

  const slug = await uniqueSlug(data.slug?.trim() || data.title);

  const post = await prisma.blogPost.create({
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt || null,
      content: data.content,
      categoryId: data.categoryId || null,
      featuredImageId: data.featuredImageId || null,
      tagsJson: tagsToJson(data.tags),
      status,
      readingMinutes: estimateReadingMinutes(data.content),
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      authorId: user.id,
      metaTitle: data.metaTitle || null,
      metaDescription: data.metaDescription || null,
      ogTitle: data.ogTitle || null,
      ogDescription: data.ogDescription || null,
    },
  });

  await logAudit({
    userId: user.id,
    action: "CONTENT_CREATE",
    entityType: "BlogPost",
    entityId: post.id,
    description: `Bericht aangemaakt: ${post.title}`,
  });
  revalidate(post.slug);
  return { ok: true, id: post.id };
}

// Returns the post if the current user is allowed to edit it, otherwise an
// error. Editors+ (blog.write.any) may edit any post; authors only their own.
async function loadEditable(id: string) {
  const user = await getCurrentUser();
  if (!user || !can(user, "blog.write.own")) {
    return { error: "Geen toegang." as string };
  }
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) return { error: "Bericht niet gevonden." };
  const canAny = can(user, "blog.write.any");
  if (!canAny && post.authorId !== user.id) {
    return { error: "Je mag alleen je eigen berichten bewerken." };
  }
  return { user, post, canPublish: can(user, "blog.publish") };
}

export async function updatePost(id: string, input: PostInput): Promise<ActionResult> {
  await assertSameOrigin();
  const ctx = await loadEditable(id);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const { user, post, canPublish } = ctx;

  const parsed = postSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  const data = parsed.data;

  // Determine the requested slug: explicit slug field wins, otherwise derive
  // from the title. Only recompute uniqueness when it actually changed.
  const requestedSlug = slugify(data.slug?.trim() || data.title);
  const slug = requestedSlug === post.slug ? post.slug : await uniqueSlug(requestedSlug, id);

  const status = clampStatusForActor(data.status, canPublish);
  const publishedAt =
    status === "PUBLISHED" ? post.publishedAt ?? new Date() : post.publishedAt;

  await prisma.blogPost.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt || null,
      content: data.content,
      categoryId: data.categoryId || null,
      featuredImageId: data.featuredImageId || null,
      tagsJson: tagsToJson(data.tags),
      status,
      readingMinutes: estimateReadingMinutes(data.content),
      publishedAt,
      metaTitle: data.metaTitle || null,
      metaDescription: data.metaDescription || null,
      ogTitle: data.ogTitle || null,
      ogDescription: data.ogDescription || null,
    },
  });

  await logAudit({
    userId: user.id,
    action: "CONTENT_UPDATE",
    entityType: "BlogPost",
    entityId: id,
    description: `Bericht bijgewerkt: ${data.title}`,
  });
  revalidate(slug);
  if (slug !== post.slug) revalidate(post.slug);
  return { ok: true };
}

// Change status from the list (publish / depublish / submit-for-review /
// archive). Publish & archive require blog.publish; authors may only move
// their own posts to REVIEW or DRAFT.
export async function setPostStatus(id: string, status: PostStatus): Promise<ActionResult> {
  await assertSameOrigin();
  if (!STATUSES.includes(status)) return { ok: false, error: "Ongeldige status." };
  const ctx = await loadEditable(id);
  if ("error" in ctx) return { ok: false, error: ctx.error };
  const { user, post, canPublish } = ctx;

  if ((status === "PUBLISHED" || status === "ARCHIVED") && !canPublish) {
    return { ok: false, error: "Je hebt geen rechten om te publiceren of archiveren." };
  }

  const publishedAt =
    status === "PUBLISHED" ? post.publishedAt ?? new Date() : post.publishedAt;

  await prisma.blogPost.update({
    where: { id },
    data: { status, publishedAt },
  });

  const action =
    status === "PUBLISHED"
      ? "CONTENT_PUBLISH"
      : status === "ARCHIVED"
        ? "CONTENT_ARCHIVE"
        : "CONTENT_UPDATE";
  await logAudit({
    userId: user.id,
    action,
    entityType: "BlogPost",
    entityId: id,
    description: `Status gewijzigd naar ${status}: ${post.title}`,
  });
  revalidate(post.slug);
  return { ok: true };
}

export async function deletePost(id: string): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.delete");
  const post = await prisma.blogPost.findUnique({ where: { id }, select: { slug: true, title: true } });
  if (!post) return { ok: false, error: "Bericht niet gevonden." };
  await prisma.blogPost.delete({ where: { id } });
  await logAudit({
    userId: user.id,
    action: "CONTENT_DELETE",
    entityType: "BlogPost",
    entityId: id,
    description: `Bericht verwijderd: ${post.title}`,
  });
  revalidate(post.slug);
  return { ok: true };
}

// Server-side Markdown preview for the editor: returns sanitised HTML so the
// client never has to render untrusted Markdown itself.
export async function previewMarkdown(md: string): Promise<string> {
  await requireAbility("blog.write.own");
  return renderMarkdown(md ?? "");
}
