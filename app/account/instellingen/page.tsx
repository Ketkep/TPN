import Link from "next/link";
import { requireAccount } from "@/lib/auth/session";
import AccountSettingsForm from "@/components/account/AccountSettingsForm";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const user = await requireAccount();

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Mijn account</span>
          <h1 id="page-title">Accountinstellingen</h1>
          <p>Beheer je naam, wachtwoord en e-mailadres.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="page-title">
        <div className="container" style={{ maxWidth: "560px" }}>
          <AccountSettingsForm user={{ name: user.name, email: user.email }} />
          <p style={{ marginTop: "var(--space-4)" }}>
            <Link href="/account">Terug naar mijn account</Link>
          </p>
        </div>
      </section>
    </>
  );
}
