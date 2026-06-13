"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { blocksSchema } from "@/lib/cms/blocks";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export interface CreateResult extends ActionResult {
  id?: string;
}

// Slugs that would collide with fixed public routes; free pages may not use them.
const RESERVED_SLUGS = new Set([
  "",
  "waarom-tpn",
  "standpunten",
  "onze-koers",
  "doe-mee",
  "contact",
  "nieuws",
  "admin",
  "account",
]);

// Resolve a unique, non-reserved slug. Appends -2, -3, ... on clash. `excludeId`
// lets an update keep its own slug.
async function uniqueSlug(base: string, excludeId?: string): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const root = slugify(base);
  if (!root || RESERVED_SLUGS.has(root)) {
    return { ok: false, error: "Deze slug is niet toegestaan." };
  }
  let candidate = root;
  let n = 1;
  // Try the root, then -2, -3, … until free.
  // (Bounded loop; in practice resolves in a couple of iterations.)
  while (true) {
    const existing = await prisma.page.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return { ok: true, slug: candidate };
    n += 1;
    candidate = `${root}-${n}`;
  }
}

const createSchema = z.object({
  title: z.string().trim().min(1, "Titel is verplicht."),
  slug: z.string().trim().optional(),
  intro: z.string().trim().optional(),
});

export async function createPage(input: unknown): Promise<CreateResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  const { title, slug, intro } = parsed.data;

  const resolved = await uniqueSlug(slug && slug.length > 0 ? slug : title);
  if (!resolved.ok) return { ok: false, error: resolved.error };

  const page = await prisma.page.create({
    data: {
      title,
      slug: resolved.slug,
      intro: intro || null,
      blocksJson: "[]",
      status: "DRAFT",
      createdById: user.id,
      updatedById: user.id,
    },
  });

  await logAudit({
    userId: user.id,
    action: "CONTENT_CREATE",
    entityType: "Page",
    entityId: page.id,
    description: `Vrije pagina aangemaakt: ${title}`,
  });

  return { ok: true, id: page.id };
}

const updateSchema = z.object({
  title: z.string().trim().min(1, "Titel is verplicht."),
  slug: z.string().trim().min(1, "Slug is verplicht."),
  intro: z.string().trim().optional(),
  blocks: z.unknown(),
  metaTitle: z.string().trim().optional(),
  metaDescription: z.string().trim().optional(),
  ogTitle: z.string().trim().optional(),
  ogDescription: z.string().trim().optional(),
  featuredImageId: z.string().nullish(),
  ogImageId: z.string().nullish(),
});

export async function updatePage(id: string, input: unknown): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  const data = parsed.data;

  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Pagina niet gevonden." };

  const blocksParsed = blocksSchema.safeParse(data.blocks);
  if (!blocksParsed.success) {
    return { ok: false, error: "Een of meer blokken zijn ongeldig." };
  }

  const resolved = await uniqueSlug(data.slug, id);
  if (!resolved.ok) return { ok: false, error: resolved.error };

  await prisma.page.update({
    where: { id },
    data: {
      title: data.title,
      slug: resolved.slug,
      intro: data.intro || null,
      blocksJson: JSON.stringify(blocksParsed.data),
      metaTitle: data.metaTitle || null,
      metaDescription: data.metaDescription || null,
      ogTitle: data.ogTitle || null,
      ogDescription: data.ogDescription || null,
      featuredImageId: data.featuredImageId || null,
      ogImageId: data.ogImageId || null,
      updatedById: user.id,
    },
  });

  await logAudit({
    userId: user.id,
    action: "CONTENT_UPDATE",
    entityType: "Page",
    entityId: id,
    description: `Vrije pagina bijgewerkt: ${data.title}`,
  });

  revalidatePath("/");
  revalidatePath(`/${resolved.slug}`);
  return { ok: true };
}

type PageStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export async function setPageStatus(id: string, status: PageStatus): Promise<ActionResult> {
  await assertSameOrigin();
  // Publishing requires the publish ability; draft/archive only need edit.
  const user =
    status === "PUBLISHED"
      ? await requireAbility("content.publish")
      : await requireAbility("content.edit");

  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Pagina niet gevonden." };

  await prisma.page.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
      updatedById: user.id,
    },
  });

  await logAudit({
    userId: user.id,
    action: status === "PUBLISHED" ? "CONTENT_PUBLISH" : status === "ARCHIVED" ? "CONTENT_ARCHIVE" : "CONTENT_UPDATE",
    entityType: "Page",
    entityId: id,
    description: `Status gewijzigd naar ${status}: ${existing.title}`,
  });

  revalidatePath("/");
  revalidatePath(`/${existing.slug}`);
  return { ok: true };
}

export async function deletePage(id: string): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.delete");

  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Pagina niet gevonden." };

  await prisma.page.delete({ where: { id } });

  await logAudit({
    userId: user.id,
    action: "CONTENT_DELETE",
    entityType: "Page",
    entityId: id,
    description: `Vrije pagina verwijderd: ${existing.title}`,
  });

  revalidatePath("/");
  revalidatePath(`/${existing.slug}`);
  return { ok: true };
}
