import "../admin.css";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Geen toegang — Beheer" };

export default async function NoAccessPage() {
  const user = await getCurrentUser();
  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>Geen toegang</h1>
        <p className="admin-sub">
          {user
            ? "Je account heeft geen rechten voor dit onderdeel van het beheer."
            : "Je bent niet ingelogd."}
        </p>
        <div className="btn-row">
          <Link className="abtn abtn-primary" href="/admin">
            Naar dashboard
          </Link>
          <Link className="abtn abtn-ghost" href="/">
            Naar de website
          </Link>
        </div>
      </div>
    </div>
  );
}
