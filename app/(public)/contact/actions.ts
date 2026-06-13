"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { tooMany } from "@/lib/rate-limit-mem";

const schema = z.object({
  name: z.string().trim().min(1, "Vul je naam in."),
  email: z.string().trim().email("Vul een geldig e-mailadres in."),
  subject: z.string().trim().optional().default(""),
  message: z.string().trim().min(10, "Schrijf een bericht van minimaal 10 tekens."),
  // Honeypot: must stay empty. Bots tend to fill every field.
  website: z.string().optional().default(""),
});

export interface ContactResult {
  ok: boolean;
  error?: string;
}

export async function submitContact(
  _prev: ContactResult | null,
  formData: FormData,
): Promise<ContactResult> {
  const parsed = schema.safeParse({
    name: formData.get("naam"),
    email: formData.get("email"),
    subject: formData.get("onderwerp"),
    message: formData.get("bericht"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Controleer de velden." };
  }
  // Honeypot tripped → silently accept without storing.
  if (parsed.data.website) return { ok: true };

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(`contact:${ip}`, 3, 5 * 60 * 1000)) {
    return { ok: false, error: "Te veel berichten verzonden. Probeer het later opnieuw." };
  }

  await prisma.formSubmission.create({
    data: {
      type: "contact",
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject || null,
      message: parsed.data.message,
      status: "NEW",
    },
  });

  return { ok: true };
}
