import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/cms/content";
import RegisterForm from "@/components/account/RegisterForm";

export const dynamic = "force-dynamic";

export default async function AccountRegisterPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  if (user) redirect("/account");

  if (!settings.allowRegistration) {
    return (
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Mijn account</span>
          <h1 id="page-title">Registreren</h1>
          <p>Registratie is momenteel gesloten.</p>
          <p style={{ marginTop: "var(--space-4)" }}>
            <Link href="/account/login">Naar inloggen</Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Mijn account</span>
          <h1 id="page-title">Account aanmaken</h1>
          <p>Maak een TPN-account aan.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="page-title">
        <div className="container">
          <div className="contact-aside reveal" style={{ maxWidth: "440px", margin: "0 auto" }}>
            <RegisterForm />
            <p style={{ marginTop: "var(--space-4)" }}>
              Al een account? <Link href="/account/login">Inloggen</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
