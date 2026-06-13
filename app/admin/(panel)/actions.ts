"use server";

import { redirect } from "next/navigation";
import { getCurrentUser, destroySession } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export async function logout() {
  const user = await getCurrentUser();
  if (user) await logAudit({ userId: user.id, action: "LOGOUT" });
  await destroySession();
  redirect("/admin/login");
}
