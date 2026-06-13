"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { buildPageSchema } from "@/lib/cms/fields";
import { PAGE_DEFAULTS, PAGE_SPECS } from "@/lib/cms/pages";
import { logAudit } from "@/lib/audit";

export interface SaveResult {
  ok: boolean;
  error?: string;
}

// Public paths that map to a fixed page key, used for revalidation on publish.
const PUBLIC_PATH: Record<string, string> = {
  home: "/",
  "waarom-tpn": "/waarom-tpn",
  "onze-koers": "/onze-koers",
  "doe-mee": "/doe-mee",
  contact: "/contact",
  standpunten: "/standpunten",
};

function validate(pageKey: string, data: unknown) {
  const spec = PAGE_SPECS[pageKey];
  if (!spec) return { ok: false as const, error: "Onbekende pagina." };
  const schema = buildPageSchema(spec);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Controleer de verplichte velden." };
  }
  return { ok: true as const, data: parsed.data };
}

export async function savePageDraft(pageKey: string, data: unknown): Promise<SaveResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.edit");
  const v = validate(pageKey, data);
  if (!v.ok) return { ok: false, error: v.error };

  await prisma.pageContent.upsert({
    where: { pageKey_status: { pageKey, status: "DRAFT" } },
    update: { dataJson: JSON.stringify(v.data), updatedById: user.id },
    create: { pageKey, status: "DRAFT", dataJson: JSON.stringify(v.data), createdById: user.id, updatedById: user.id },
  });

  await logAudit({ userId: user.id, action: "CONTENT_UPDATE", entityType: "PageContent", entityId: pageKey, description: `Concept opgeslagen: ${pageKey}` });
  return { ok: true };
}

export async function publishPage(pageKey: string, data: unknown): Promise<SaveResult> {
  await assertSameOrigin();
  const user = await requireAbility("content.publish");
  const v = validate(pageKey, data);
  if (!v.ok) return { ok: false, error: v.error };

  const json = JSON.stringify(v.data);
  const existing = await prisma.pageContent.findUnique({
    where: { pageKey_status: { pageKey, status: "PUBLISHED" } },
  });
  const version = (existing?.version ?? 0) + 1;

  // Publish, and keep the draft in sync so editors continue from the live copy.
  await prisma.$transaction([
    prisma.pageContent.upsert({
      where: { pageKey_status: { pageKey, status: "PUBLISHED" } },
      update: { dataJson: json, version, publishedAt: new Date(), updatedById: user.id },
      create: { pageKey, status: "PUBLISHED", dataJson: json, version, publishedAt: new Date(), createdById: user.id, updatedById: user.id },
    }),
    prisma.pageContent.upsert({
      where: { pageKey_status: { pageKey, status: "DRAFT" } },
      update: { dataJson: json, updatedById: user.id },
      create: { pageKey, status: "DRAFT", dataJson: json, createdById: user.id, updatedById: user.id },
    }),
  ]);

  await logAudit({ userId: user.id, action: "CONTENT_PUBLISH", entityType: "PageContent", entityId: pageKey, description: `Gepubliceerd: ${pageKey} (v${version})` });

  const path = PUBLIC_PATH[pageKey];
  if (path) revalidatePath(path);
  return { ok: true };
}

// Resets the published default for a page (used by "standaardcontent herstellen"
// when confirmed server-side as well). Returns the default data to the client.
export async function getPageDefault(pageKey: string): Promise<unknown> {
  return PAGE_DEFAULTS[pageKey] ?? {};
}
