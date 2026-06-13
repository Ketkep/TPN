import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { can } from "@/lib/permissions/roles";
import SubmissionsList, {
  SubmissionRow,
} from "@/components/admin/SubmissionsList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inzendingen — Beheer" };

export default async function InzendingenPage() {
  const user = await requireAbility("admin.view");

  const submissions = await prisma.formSubmission.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows: SubmissionRow[] = submissions.map((s) => ({
    id: s.id,
    type: s.type,
    name: s.name,
    email: s.email,
    subject: s.subject,
    message: s.message,
    status: s.status,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <section className="panel">
      <h1 className="admin-h1">Inzendingen</h1>
      <p className="admin-sub">
        Berichten via het contact-/denk-mee-formulier.
      </p>
      <SubmissionsList
        submissions={rows}
        canDelete={can(user, "content.delete")}
      />
    </section>
  );
}
