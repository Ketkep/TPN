"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/audit";

export interface NavResult {
  ok: boolean;
  error?: string;
}

// Navigation drives the public header/footer site-wide, so a change must
// refresh every public route that renders them.
const REVALIDATE_PATHS = [
  "/",
  "/admin/navigatie",
  "/standpunten",
  "/waarom-tpn",
  "/onze-koers",
  "/doe-mee",
  "/contact",
];

function revalidateAll(): void {
  for (const path of REVALIDATE_PATHS) revalidatePath(path);
}

const locationSchema = z.enum(["HEADER", "FOOTER", "BOTH"]);

const createSchema = z.object({
  label: z.string().trim().min(1, "Label is verplicht.").max(120),
  url: z.string().trim().min(1, "URL is verplicht.").max(2048),
  location: locationSchema,
  openInNew: z.boolean(),
  isButton: z.boolean(),
});

const updateSchema = createSchema.extend({
  active: z.boolean(),
});

export type CreateNavInput = z.input<typeof createSchema>;
export type UpdateNavInput = z.input<typeof updateSchema>;

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Controleer de ingevulde velden.";
}

export async function createNavItem(input: CreateNavInput): Promise<NavResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const data = parsed.data;

  // Append to the end of the chosen location group.
  const last = await prisma.navigationItem.findFirst({
    where: { location: data.location },
    orderBy: { order: "desc" },
  });
  const order = (last?.order ?? 0) + 1;

  const item = await prisma.navigationItem.create({
    data: {
      label: data.label,
      url: data.url,
      location: data.location,
      openInNew: data.openInNew,
      isButton: data.isButton,
      order,
    },
  });

  await logAudit({
    userId: user.id,
    action: "NAV_UPDATE",
    entityType: "NavigationItem",
    entityId: item.id,
    description: `Navigatie-item toegevoegd: ${item.label} (${item.location})`,
  });

  revalidateAll();
  return { ok: true };
}

export async function updateNavItem(id: string, input: UpdateNavInput): Promise<NavResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const data = parsed.data;

  const existing = await prisma.navigationItem.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Navigatie-item niet gevonden." };

  await prisma.navigationItem.update({
    where: { id },
    data: {
      label: data.label,
      url: data.url,
      location: data.location,
      openInNew: data.openInNew,
      isButton: data.isButton,
      active: data.active,
    },
  });

  await logAudit({
    userId: user.id,
    action: "NAV_UPDATE",
    entityType: "NavigationItem",
    entityId: id,
    description: `Navigatie-item bijgewerkt: ${data.label}`,
  });

  revalidateAll();
  return { ok: true };
}

export async function deleteNavItem(id: string): Promise<NavResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const existing = await prisma.navigationItem.findUnique({ where: { id } });
  if (!existing) return { ok: false, error: "Navigatie-item niet gevonden." };

  await prisma.navigationItem.delete({ where: { id } });

  await logAudit({
    userId: user.id,
    action: "NAV_UPDATE",
    entityType: "NavigationItem",
    entityId: id,
    description: `Navigatie-item verwijderd: ${existing.label}`,
  });

  revalidateAll();
  return { ok: true };
}

export async function moveNavItem(id: string, direction: "up" | "down"): Promise<NavResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");

  const current = await prisma.navigationItem.findUnique({ where: { id } });
  if (!current) return { ok: false, error: "Navigatie-item niet gevonden." };

  // Find the adjacent item within the same location group.
  const neighbour = await prisma.navigationItem.findFirst({
    where:
      direction === "up"
        ? { location: current.location, order: { lt: current.order } }
        : { location: current.location, order: { gt: current.order } },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbour) return { ok: false, error: "Item kan niet verder verplaatst worden." };

  // Swap the order values inside a transaction.
  await prisma.$transaction([
    prisma.navigationItem.update({ where: { id: current.id }, data: { order: neighbour.order } }),
    prisma.navigationItem.update({ where: { id: neighbour.id }, data: { order: current.order } }),
  ]);

  await logAudit({
    userId: user.id,
    action: "NAV_UPDATE",
    entityType: "NavigationItem",
    entityId: id,
    description: `Navigatie-item verplaatst (${direction}): ${current.label}`,
  });

  revalidateAll();
  return { ok: true };
}
