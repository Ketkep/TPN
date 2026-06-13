"use client";

import { useMemo, useState, useTransition } from "react";
import {
  ROLE_LABELS,
  Role,
  canAssignRole,
  canManageUser,
  isRole,
} from "@/lib/permissions/roles";
import {
  createUser,
  updateUserRole,
  setUserStatus,
  deleteUser,
} from "@/lib/actions/users";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
}

interface RoleOption {
  value: string;
  label: string;
}

interface Props {
  users: UserRow[];
  actorId: string;
  actorRole: string;
  roleOptions: RoleOption[];
}

type Flash = { kind: "success" | "error"; message: string } | null;

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function UsersTable({ users, actorId, actorRole, roleOptions }: Props) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [flash, setFlash] = useState<Flash>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [isPending, startTransition] = useTransition();

  const actor = { id: actorId, role: actorRole };

  // How many active super admins exist — used to disable controls that would
  // remove the last one (server still enforces this).
  const activeSuperAdmins = useMemo(
    () => users.filter((u) => u.role === "SUPER_ADMIN" && u.status === "ACTIVE").length,
    [users],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
        return false;
      }
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, query, roleFilter, statusFilter]);

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    startTransition(async () => {
      const res = await fn();
      if (res.ok) {
        setFlash({ kind: "success", message: success });
      } else {
        setFlash({ kind: "error", message: res.error ?? "Er ging iets mis." });
      }
    });
  }

  // Roles the actor may assign to a given target (for the inline role select).
  function assignableRoles(target: { id: string; role: string }): RoleOption[] {
    return roleOptions.filter(
      (o) => isRole(o.value) && canAssignRole(actor, target, o.value as Role),
    );
  }

  // Roles the actor may assign to a brand new user (modeled as a fresh member).
  const creatableRoles = useMemo(
    () =>
      roleOptions.filter(
        (o) =>
          isRole(o.value) &&
          canAssignRole(actor, { id: "__new__", role: "MEMBER" }, o.value as Role),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [roleOptions, actorId, actorRole],
  );

  return (
    <div>
      {flash && (
        <p className={flash.kind === "success" ? "flash flash-success" : "flash flash-error"}>
          {flash.message}
        </p>
      )}

      <div className="toolbar">
        <input
          className="input grow"
          type="search"
          placeholder="Zoek op naam of e-mail…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="select"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter op rol"
        >
          <option value="ALL">Alle rollen</option>
          {roleOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter op status"
        >
          <option value="ALL">Alle statussen</option>
          <option value="ACTIVE">Actief</option>
          <option value="INACTIVE">Inactief</option>
        </select>
        <button
          type="button"
          className="abtn abtn-primary"
          onClick={() => setShowAdd(true)}
        >
          Gebruiker toevoegen
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">Geen gebruikers gevonden.</div>
      ) : (
        <table className="atable">
          <thead>
            <tr>
              <th>Naam</th>
              <th>E-mail</th>
              <th>Rol</th>
              <th>Status</th>
              <th>Geregistreerd</th>
              <th>Laatste login</th>
              <th>Acties</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const manageable = canManageUser(actor, u);
              const isSelf = u.id === actorId;
              const isLastSuperAdmin =
                u.role === "SUPER_ADMIN" && activeSuperAdmins <= 1;
              const options = assignableRoles(u);
              // Always include the user's current role so the select shows it.
              const hasCurrent = options.some((o) => o.value === u.role);
              const currentLabel = ROLE_LABELS[u.role as Role] ?? u.role;
              const roleDisabled = !manageable || options.length === 0 || isLastSuperAdmin;

              return (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      className="select"
                      value={u.role}
                      disabled={roleDisabled || isPending}
                      onChange={(e) =>
                        run(
                          () => updateUserRole(u.id, e.target.value),
                          "Rol gewijzigd.",
                        )
                      }
                      aria-label="Rol wijzigen"
                    >
                      {!hasCurrent && (
                        <option value={u.role}>{currentLabel}</option>
                      )}
                      {options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span
                      className={
                        u.status === "ACTIVE"
                          ? "badge badge-published"
                          : "badge badge-archived"
                      }
                    >
                      {u.status === "ACTIVE" ? "Actief" : "Inactief"}
                    </span>{" "}
                    {u.status === "ACTIVE" ? (
                      <button
                        type="button"
                        className="abtn abtn-ghost"
                        disabled={!manageable || isSelf || isLastSuperAdmin || isPending}
                        onClick={() =>
                          run(
                            () => setUserStatus(u.id, "INACTIVE"),
                            "Gebruiker gedeactiveerd.",
                          )
                        }
                      >
                        Deactiveren
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="abtn abtn-ghost"
                        disabled={!manageable || isPending}
                        onClick={() =>
                          run(
                            () => setUserStatus(u.id, "ACTIVE"),
                            "Gebruiker geactiveerd.",
                          )
                        }
                      >
                        Activeren
                      </button>
                    )}
                  </td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td>{formatDate(u.lastLoginAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="abtn abtn-danger"
                      disabled={!manageable || isSelf || isLastSuperAdmin || isPending}
                      onClick={() => {
                        if (!confirm(`Gebruiker "${u.name}" verwijderen?`)) return;
                        run(() => deleteUser(u.id), "Gebruiker verwijderd.");
                      }}
                    >
                      Verwijderen
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {showAdd && (
        <AddUserModal
          roleOptions={creatableRoles}
          isPending={isPending}
          onClose={() => setShowAdd(false)}
          onSubmit={(data) =>
            run(async () => {
              const res = await createUser(data);
              if (res.ok) setShowAdd(false);
              return res;
            }, "Gebruiker toegevoegd.")
          }
        />
      )}
    </div>
  );
}

function AddUserModal({
  roleOptions,
  isPending,
  onClose,
  onSubmit,
}: {
  roleOptions: RoleOption[];
  isPending: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; email: string; password: string; role: string }) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(roleOptions[0]?.value ?? "MEMBER");

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Gebruiker toevoegen</h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ name, email, password, role });
          }}
        >
          <div className="field">
            <label htmlFor="add-name">Naam</label>
            <input
              id="add-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="add-email">E-mail</label>
            <input
              id="add-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="add-password">Wachtwoord</label>
            <input
              id="add-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="add-role">Rol</label>
            <select
              id="add-role"
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {roleOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="btn-row">
            <button type="submit" className="abtn abtn-primary" disabled={isPending}>
              Opslaan
            </button>
            <button type="button" className="abtn abtn-secondary" onClick={onClose}>
              Annuleren
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
