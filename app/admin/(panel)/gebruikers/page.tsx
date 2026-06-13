import { prisma } from "@/lib/db";
import { requireAbility } from "@/lib/auth/session";
import { ROLES, ROLE_LABELS, Role } from "@/lib/permissions/roles";
import UsersTable, { UserRow } from "@/components/admin/UsersTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gebruikers — Beheer" };

export default async function GebruikersPage() {
  const actor = await requireAbility("users.manage");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  const rows: UserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
  }));

  const roleOptions = ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r as Role] }));

  return (
    <section className="panel">
      <h1 className="admin-h1">Gebruikers</h1>
      <p className="admin-sub">
        Beheer accounts, rollen en toegang tot het beheerpaneel.
      </p>
      <UsersTable
        users={rows}
        actorId={actor.id}
        actorRole={actor.role}
        roleOptions={roleOptions}
      />
    </section>
  );
}
