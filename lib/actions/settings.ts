"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/auth/origin";
import { can } from "@/lib/permissions/roles";
import { logAudit } from "@/lib/audit";
import { SETTING_DEFAULTS, SettingKey } from "@/lib/cms/site-defaults";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const SETTINGS_PATH = "/admin/instellingen";

// Keys that only a Super Admin (settings.dangerous) may change.
const DANGEROUS_KEYS: SettingKey[] = ["allowRegistration", "maintenanceMode"];

function isSettingKey(key: string): key is SettingKey {
  return Object.prototype.hasOwnProperty.call(SETTING_DEFAULTS, key);
}

// Persist a batch of site settings. Non-dangerous keys are saveable by anyone
// with settings.general; dangerous keys are silently ignored unless the actor
// also has settings.dangerous.
export async function updateSettings(
  values: Record<string, string | boolean>,
): Promise<ActionResult> {
  await assertSameOrigin();
  const user = await requireAbility("settings.general");

  const canDangerous = can(user, "settings.dangerous");

  const changedKeys: SettingKey[] = [];

  for (const [key, rawValue] of Object.entries(values)) {
    if (!isSettingKey(key)) continue; // unknown key — skip
    if (DANGEROUS_KEYS.includes(key) && !canDangerous) continue; // reject dangerous key

    const def = SETTING_DEFAULTS[key];
    let value: string;
    if (typeof def === "boolean") {
      const bool = typeof rawValue === "boolean" ? rawValue : rawValue === "true";
      value = bool ? "true" : "false";
    } else {
      value = typeof rawValue === "boolean" ? String(rawValue) : rawValue;
    }

    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
    changedKeys.push(key);
  }

  if (changedKeys.length === 0) {
    return { ok: false, error: "Geen wijzigingen om op te slaan." };
  }

  await logAudit({
    userId: user.id,
    action: "SETTINGS_UPDATE",
    entityType: "SiteSetting",
    description: `Instellingen bijgewerkt: ${changedKeys.join(", ")}`,
  });

  revalidatePath("/");
  revalidatePath(SETTINGS_PATH);
  return { ok: true };
}
