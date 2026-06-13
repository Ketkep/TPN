import Link from "next/link";
import { requireAbility } from "@/lib/auth/session";
import NewPageForm from "@/components/admin/NewPageForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nieuwe pagina — Beheer" };

export default async function NieuwePagina() {
  await requireAbility("content.edit");

  return (
    <>
      <div className="panel-section-title">
        <div>
          <h1 className="admin-h1">Nieuwe pagina</h1>
          <p className="admin-sub" style={{ marginBottom: 0 }}>
            Maak een vrije pagina aan. Daarna kun je blokken toevoegen en publiceren.
          </p>
        </div>
        <Link className="abtn abtn-ghost" href="/admin/paginas">
          ← Terug naar pagina&apos;s
        </Link>
      </div>
      <NewPageForm />
    </>
  );
}
