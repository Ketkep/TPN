"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import { ICON_KEYS } from "@/components/public/Icon";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const themeSchema = z.object({
  name: z.string().trim().min(1, "Naam is verplicht."),
  slug: z.string().trim().min(1, "Slug is verplicht."),
  summary: z.string().trim().min(1, "Samenvatting is verplicht."),
  icon: z.string().trim().min(1),
  problem: z.string().trim().min(1, "Het probleem is verplicht."),
  direction: z.string().trim().min(1, "Onze richting is verplicht."),
  notWant: z.string().trim().min(1, "“Wat TPN hier niet wil” is verplicht."),
  active: z.boolean().default(true),
});

const proposalSchema = z.object({
  title: z.string().trim().min(1, "Titel is verplicht."),
  body: z.string().trim().min(1, "Toelichting is verplicht."),
  term: z.enum(["SHORT", "LONG"]),
});

function revalidate() {
  revalidatePath("/standpunten");
}

export async function createTheme(input: z.input<typeof themeSchema>): Promise<ActionResult & { id?: string }> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };
  const slug = slugify(parsed.data.slug);
  const exists = await prisma.policyTheme.findUnique({ where: { slug } });
  if (exists) return { ok: false, error: "Er bestaat al een thema met deze slug." };
  const max = await prisma.policyTheme.aggregate({ _max: { order: true } });
  const theme = await prisma.policyTheme.create({
    data: { ...parsed.data, slug, order: (max._max.order ?? -1) + 1 },
  });
  await logAudit({ userId: user.id, action: "CONTENT_CREATE", entityType: "PolicyTheme", entityId: theme.id, description: `Thema aangemaakt: ${theme.name}` });
  revalidate();
  return { ok: true, id: theme.id };
}

export async function updateTheme(id: string, input: z.input<typeof themeSchema>): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };
  const slug = slugify(parsed.data.slug);
  const clash = await prisma.policyTheme.findFirst({ where: { slug, NOT: { id } } });
  if (clash) return { ok: false, error: "Slug is al in gebruik." };
  await prisma.policyTheme.update({ where: { id }, data: { ...parsed.data, slug } });
  await logAudit({ userId: user.id, action: "CONTENT_UPDATE", entityType: "PolicyTheme", entityId: id, description: `Thema bijgewerkt: ${parsed.data.name}` });
  revalidate();
  return { ok: true };
}

export async function deleteTheme(id: string): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.delete");
  await prisma.policyTheme.delete({ where: { id } });
  await logAudit({ userId: user.id, action: "CONTENT_DELETE", entityType: "PolicyTheme", entityId: id });
  revalidate();
  return { ok: true };
}

export async function moveTheme(id: string, direction: "up" | "down"): Promise<ActionResult> {
  await assertSameOrigin();
  await requireAbility("content.edit");
  const all = await prisma.policyTheme.findMany({ orderBy: { order: "asc" } });
  const idx = all.findIndex((t) => t.id === id);
  const swap = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swap < 0 || swap >= all.length) return { ok: false };
  await prisma.$transaction([
    prisma.policyTheme.update({ where: { id: all[idx].id }, data: { order: all[swap].order } }),
    prisma.policyTheme.update({ where: { id: all[swap].id }, data: { order: all[idx].order } }),
  ]);
  revalidate();
  return { ok: true };
}

export async function createProposal(themeId: string, input: z.input<typeof proposalSchema>): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");
  const parsed = proposalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };
  const max = await prisma.policyProposal.aggregate({ where: { themeId }, _max: { order: true } });
  await prisma.policyProposal.create({ data: { themeId, ...parsed.data, order: (max._max.order ?? -1) + 1 } });
  await logAudit({ userId: user.id, action: "CONTENT_UPDATE", entityType: "PolicyProposal", entityId: themeId, description: "Voorstel toegevoegd" });
  revalidate();
  return { ok: true };
}

export async function updateProposal(id: string, input: z.input<typeof proposalSchema>): Promise<ActionResult> {
  await assertSameOrigin();
  await requireAbility("content.edit");
  const parsed = proposalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };
  await prisma.policyProposal.update({ where: { id }, data: parsed.data });
  revalidate();
  return { ok: true };
}

export async function deleteProposal(id: string): Promise<ActionResult> {
  await assertSameOrigin();
  await requireAbility("content.edit");
  await prisma.policyProposal.delete({ where: { id } });
  revalidate();
  return { ok: true };
}

export async function moveProposal(id: string, direction: "up" | "down"): Promise<ActionResult> {
  await assertSameOrigin();
  await requireAbility("content.edit");
  const prop = await prisma.policyProposal.findUnique({ where: { id } });
  if (!prop) return { ok: false };
  const all = await prisma.policyProposal.findMany({ where: { themeId: prop.themeId }, orderBy: { order: "asc" } });
  const idx = all.findIndex((p) => p.id === id);
  const swap = direction === "up" ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= all.length) return { ok: false };
  await prisma.$transaction([
    prisma.policyProposal.update({ where: { id: all[idx].id }, data: { order: all[swap].order } }),
    prisma.policyProposal.update({ where: { id: all[swap].id }, data: { order: all[idx].order } }),
  ]);
  revalidate();
  return { ok: true };
}

export async function iconKeys(): Promise<string[]> {
  return ICON_KEYS;
}
