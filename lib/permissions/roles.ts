// Central, server-enforced permission model.
// UI hiding is never the security boundary — every mutation re-checks `can()`.

export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "AUTHOR",
  "VIEWER",
  "MEMBER",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
  AUTHOR: "Auteur",
  VIEWER: "Viewer",
  MEMBER: "Lid",
};

// Roles that may access the admin area at all.
export const ADMIN_ROLES: Role[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "AUTHOR",
  "VIEWER",
];

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function canAccessAdmin(role: string): boolean {
  return isRole(role) && ADMIN_ROLES.includes(role);
}

// All discrete abilities used across the app.
export type Ability =
  | "users.manage" // create/edit/delete users, change roles
  | "settings.dangerous" // registration toggle, maintenance mode, security
  | "settings.general" // general + homepage settings
  | "content.edit" // edit pages / homepage / themes
  | "content.publish" // publish pages / homepage
  | "content.delete" // delete content & media
  | "blog.write.any" // create/edit any blog post
  | "blog.write.own" // create/edit own blog posts
  | "blog.publish" // publish blog posts
  | "media.upload" // upload media
  | "admin.view"; // view the admin area

// A user shape sufficient for permission checks.
export interface ActorLike {
  role: string;
}

const MATRIX: Record<Ability, Role[]> = {
  "users.manage": ["SUPER_ADMIN", "ADMIN"],
  "settings.dangerous": ["SUPER_ADMIN"],
  "settings.general": ["SUPER_ADMIN", "ADMIN"],
  "content.edit": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "content.publish": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "content.delete": ["SUPER_ADMIN", "ADMIN"],
  "blog.write.any": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "blog.write.own": ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"],
  "blog.publish": ["SUPER_ADMIN", "ADMIN", "EDITOR"],
  "media.upload": ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"],
  "admin.view": ADMIN_ROLES,
};

export function can(actor: ActorLike | null | undefined, ability: Ability): boolean {
  if (!actor || !isRole(actor.role)) return false;
  return MATRIX[ability].includes(actor.role);
}

// Whether `actor` is allowed to manage (edit/delete/change role of) `target`.
// Hard rules:
//  - Admins cannot touch Super Admins, and cannot promote anyone to Super Admin.
//  - Nobody can elevate their own role.
export function canManageUser(
  actor: { id: string; role: string },
  target: { id: string; role: string },
): boolean {
  if (!can(actor, "users.manage")) return false;
  if (actor.role === "SUPER_ADMIN") return true;
  // Admin: may manage everyone except Super Admins.
  if (actor.role === "ADMIN") return target.role !== "SUPER_ADMIN";
  return false;
}

// Whether `actor` may assign `newRole` to `target`.
export function canAssignRole(
  actor: { id: string; role: string },
  target: { id: string; role: string },
  newRole: Role,
): boolean {
  if (!canManageUser(actor, target)) return false;
  // Nobody can raise their own role.
  if (actor.id === target.id && rank(newRole) > rank(actor.role as Role)) {
    return false;
  }
  // Admins cannot promote anyone to Super Admin.
  if (actor.role === "ADMIN" && newRole === "SUPER_ADMIN") return false;
  return true;
}

// Numeric privilege rank, higher = more powerful. Used to prevent self-elevation.
export function rank(role: Role): number {
  const order: Record<Role, number> = {
    MEMBER: 0,
    VIEWER: 1,
    AUTHOR: 2,
    EDITOR: 3,
    ADMIN: 4,
    SUPER_ADMIN: 5,
  };
  return order[role];
}
