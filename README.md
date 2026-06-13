# TPN | Toekomst Plan Nederland — CMS

A custom, production-aware CMS built **behind** the existing TPN public site. The
public website looks and behaves exactly as before; all content (pages, sections,
policy themes, navigation, settings, media, blog) is now editable through an
admin dashboard, with hardcoded defaults used both to seed the database and as a
runtime fallback so the site never renders empty.

Built with **Next.js (App Router) + React + TypeScript**, **Prisma** (SQLite for
local development, PostgreSQL-compatible schema), a custom session-based auth
layer, and **zod** validation on every server input.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
#    Edit .env if needed. For local development the defaults work as-is.

# 3. Create the database and run migrations
npx prisma migrate dev

# 4. Seed the database (admin user + all default content + navigation + categories)
npm run db:seed

# 5. Start the dev server
npm run dev
```

Open <http://localhost:3000> for the public site and
<http://localhost:3000/admin/login> for the admin.

A one-shot setup for a fresh, already-migrated environment:

```bash
npm run setup   # prisma migrate deploy + generate + seed
```

### Seed admin — ⚠ change the password

The seed creates a Super Admin:

- **E-mail:** `admin@tpn.nl`
- **Wachtwoord:** `change-this-password`

> **Change this password immediately after the first login.** While the seed
> password is still in use, a warning banner is shown across the admin dashboard.
> The credentials can be overridden via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`
> in `.env` before seeding.

---

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run start` | Start the production server |
| `npm run prisma:migrate` | Create/apply a dev migration |
| `npm run db:seed` | Seed admin + default content |
| `npm run setup` | Deploy migrations + generate + seed |

---

## Production / PostgreSQL

The schema avoids SQLite-only features (no Prisma `enum` types, no native `Json`
columns — enum-like values are `String` validated with zod, JSON is stored as
text and validated with zod). To deploy on PostgreSQL:

1. In `prisma/schema.prisma`, set `datasource db { provider = "postgresql" }`.
2. Point `DATABASE_URL` at your Postgres instance.
3. `npx prisma migrate deploy && npm run db:seed`.

No further schema changes are required.

Set a strong `SESSION_SECRET` and the correct `NEXT_PUBLIC_SITE_URL` in
production. Session cookies are `httpOnly` + `sameSite=lax` and `secure` in
production.

---

## Architecture

```
app/
  (public)/            Public site (header/footer layout, exact house style)
    page.tsx           Homepage
    waarom-tpn/        Fixed pages, each reading from CMS with defaults fallback
    standpunten/       Policy themes (relational records)
    onze-koers/  doe-mee/  contact/
    nieuws/            Blog index + [slug] detail (published only)
    [slug]/            Free pages (block system), published only
  account/             Public member accounts (register/login/profile/settings)
  admin/
    login/  geen-toegang/
    (panel)/           Authenticated admin (sidebar layout)
      page.tsx         Dashboard
      homepage/  paginas/  standpunten/  blog/  media/
      navigatie/  instellingen/  gebruikers/  inzendingen/  audit-log/
  sitemap.ts  robots.ts
components/
  public/              Header, footer, behaviours, icons, blocks, CTA
  admin/               Editors (PageEditor, BlockEditor, ThemeEditor, …)
  account/
lib/
  auth/                password hashing, sessions, rate limiting, CSRF origin check
  permissions/         roles + ability matrix (can(), canManageUser(), …)
  cms/                 page specs + default content, content readers, SEO
  uploads/             storage abstraction + upload validation
  actions/             server actions (mutations), zod-validated, permission-checked
  db.ts  markdown.ts  slug.ts  audit.ts
prisma/
  schema.prisma  seed.ts  migrations/
public/
  assets/logo.png  uploads/YYYY/MM/   (uploaded media)
```

### Content model: defaults, draft & publish

- **Fixed pages** (home, waarom-tpn, onze-koers, doe-mee, contact, standpunten)
  store their full section content as validated JSON in `PageContent`, with a
  **DRAFT and a PUBLISHED row side by side**. Editors can keep working on the
  draft without going live. Publishing copies the draft to the published row and
  revalidates the public page.
- The **default content** lives in `lib/cms/pages.ts` and
  `lib/cms/standpunten-defaults.ts`. It is the exact current site content and is
  used both to seed the database and as the fallback when no CMS row exists — so
  the public site always renders, even with an empty database.
- **Policy themes** (standpunten) are relational records (`PolicyTheme` +
  `PolicyProposal`) with order and active flags.
- **Free pages** use a block system (`Page.blocksJson`) with a fixed set of block
  types; **blog posts** use Markdown rendered through a sanitizer.

### Preview

Logged-in editors can preview unpublished drafts of fixed pages by appending
`?preview=1` to the public URL (the "Voorbeeld bekijken" button does this).
Anonymous visitors can never see drafts, even via a direct URL.

---

## Roles & permissions

Roles (enum-like, server-enforced in `lib/permissions/roles.ts`):
`SUPER_ADMIN`, `ADMIN`, `EDITOR`, `AUTHOR`, `VIEWER`, `MEMBER`.

- Permissions are always checked **server-side** in every server action; hiding
  UI is never the security boundary.
- Admins cannot edit, delete, or change the role of a Super Admin, and cannot
  promote anyone to Super Admin.
- Nobody can raise their own role; the last Super Admin cannot be deleted or
  demoted.
- New public accounts are always `MEMBER` and never have admin access.
- Authors may write their own blog posts and submit them for review, but cannot
  publish.

---

## Security

- Passwords hashed with bcrypt (cost 12).
- Server-side sessions; only a hash of the session token is stored in the DB.
- Login rate limiting (5 attempts / 15 min per email+IP) with a generic error.
- Server actions verify request origin (CSRF defense).
- All inputs validated with zod; Markdown sanitized (`sanitize-html`) before
  rendering; no raw user HTML.
- Uploads: extension + MIME allowlist (jpg, jpeg, png, webp, pdf), 10 MB max,
  filenames normalized against path injection. SVG and video are not allowed in
  v1. A storage abstraction (`lib/uploads/storage.ts`) makes S3/R2 pluggable.
- No `passwordHash` is ever returned to the client.

---

## Media

Uploaded files are stored under `public/uploads/YYYY/MM/` and served as static
files. The `uploads/` directory is git-ignored (only a `.gitkeep` is committed).
