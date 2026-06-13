import Link from "next/link";
import { requireAccount } from "@/lib/auth/session";
import { ROLE_LABELS, isRole } from "@/lib/permissions/roles";
import { accountLogout } from "@/lib/actions/account";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireAccount();
  const roleLabel = isRole(user.role) ? ROLE_LABELS[user.role] : user.role;

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Mijn account</span>
          <h1 id="page-title">Mijn account</h1>
          <p>Welkom terug, {user.name}.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="overview-title">
        <div className="container">
          <div className="contact-aside reveal" style={{ maxWidth: "560px" }}>
            <h2 id="overview-title">Profiel</h2>
            <p>
              <strong>Naam:</strong> {user.name}
            </p>
            <p>
              <strong>E-mailadres:</strong> {user.email}
            </p>
            <p>
              <strong>Rol:</strong> {roleLabel}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
              <Link className="btn btn-primary" href="/account/instellingen">
                Accountinstellingen
              </Link>
              <form action={accountLogout}>
                <button className="btn btn-secondary" type="submit">
                  Uitloggen
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
