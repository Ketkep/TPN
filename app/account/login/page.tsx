import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/cms/content";
import AccountLoginForm from "@/components/account/AccountLoginForm";

export const dynamic = "force-dynamic";

export default async function AccountLoginPage() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  if (user) redirect("/account");

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">Mijn account</span>
          <h1 id="page-title">Inloggen</h1>
          <p>Log in op je TPN-account.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="page-title">
        <div className="container">
          <div className="contact-aside reveal" style={{ maxWidth: "440px", margin: "0 auto" }}>
            <AccountLoginForm />
            {settings.allowRegistration && (
              <p style={{ marginTop: "var(--space-4)" }}>
                Nog geen account?{" "}
                <Link href="/account/register">Account aanmaken</Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
