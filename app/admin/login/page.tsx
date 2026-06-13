import "../admin.css";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { canAccessAdmin } from "@/lib/permissions/roles";
import { adminLogin } from "./actions";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inloggen — Beheer" };

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user && canAccessAdmin(user.role)) redirect("/admin");

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>Beheer — inloggen</h1>
        <p className="admin-sub">Log in om de inhoud van TPN te beheren.</p>
        <LoginForm action={adminLogin} redirectTo="/admin" />
      </div>
    </div>
  );
}
