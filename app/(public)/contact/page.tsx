import type { Metadata } from "next";
import { getPageContent, getSettings } from "@/lib/cms/content";
import { resolvePreview } from "@/lib/cms/preview";
import { buildMetadata } from "@/lib/cms/seo";
import { ContactData } from "@/lib/cms/pages";
import ContactForm from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPageContent<ContactData>("contact");
  return buildMetadata(data.seo, "/contact");
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preview = await resolvePreview(await searchParams);
  const [{ hero, form, aside }, settings] = await Promise.all([
    getPageContent<ContactData>("contact", { preview }),
    getSettings(),
  ]);

  return (
    <>
      <section className="page-hero grid-motif" aria-labelledby="page-title">
        <div className="container">
          <span className="kicker">{hero.kicker}</span>
          <h1 id="page-title">{hero.title}</h1>
          <p>{hero.intro}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="form-title">
        <div className="container contact-grid">
          <div className="reveal">
            <h2 id="form-title">{form.title}</h2>
            <ContactForm submitLabel={form.submitLabel} />
          </div>

          {aside.visible !== false && (
            <aside className="contact-aside reveal reveal-d1" aria-labelledby="direct-title">
              <h2 id="direct-title">{aside.title}</h2>
              <p>
                E-mail:{" "}
                {settings.contactEmail ? (
                  <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
                ) : (
                  "volgt binnenkort"
                )}
              </p>
              <p>
                Instagram:{" "}
                <a href={settings.instagramUrl} rel="noopener" target="_blank">
                  {settings.instagramHandle}
                </a>
              </p>
              <p>{aside.note}</p>
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
