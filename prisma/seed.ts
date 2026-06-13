import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PAGE_DEFAULTS, PAGE_KEYS } from "../lib/cms/pages";
import { THEME_DEFAULTS } from "../lib/cms/standpunten-defaults";
import {
  BLOG_CATEGORY_DEFAULTS,
  NAV_DEFAULTS,
  SETTING_DEFAULTS,
} from "../lib/cms/site-defaults";
import { slugify } from "../lib/slug";

const prisma = new PrismaClient();

async function main() {
  // --- Seed admin -----------------------------------------------------------
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@tpn.nl";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "change-this-password";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "TPN Beheerder",
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    },
  });
  console.log(`✓ Seed-admin: ${email}`);

  // --- Fixed page content (DRAFT + PUBLISHED side by side) ------------------
  for (const key of PAGE_KEYS) {
    const dataJson = JSON.stringify(PAGE_DEFAULTS[key]);
    for (const status of ["PUBLISHED", "DRAFT"]) {
      await prisma.pageContent.upsert({
        where: { pageKey_status: { pageKey: key, status } },
        update: {},
        create: {
          pageKey: key,
          status,
          dataJson,
          version: 1,
          publishedAt: status === "PUBLISHED" ? new Date() : null,
        },
      });
    }
  }
  console.log(`✓ Pagina-content geseed (${PAGE_KEYS.length} pagina's)`);

  // --- Policy themes + proposals --------------------------------------------
  for (let ti = 0; ti < THEME_DEFAULTS.length; ti++) {
    const t = THEME_DEFAULTS[ti];
    const theme = await prisma.policyTheme.upsert({
      where: { slug: t.slug },
      update: {},
      create: {
        slug: t.slug,
        name: t.name,
        summary: t.summary,
        icon: t.icon,
        problem: t.problem,
        direction: t.direction,
        notWant: t.notWant,
        order: ti,
        active: true,
      },
    });
    // Only seed proposals if this theme has none yet (idempotent).
    const existing = await prisma.policyProposal.count({ where: { themeId: theme.id } });
    if (existing === 0) {
      for (let pi = 0; pi < t.proposals.length; pi++) {
        const p = t.proposals[pi];
        await prisma.policyProposal.create({
          data: {
            themeId: theme.id,
            title: p.title,
            body: p.body,
            term: p.term,
            order: pi,
          },
        });
      }
    }
  }
  console.log(`✓ Standpunten geseed (${THEME_DEFAULTS.length} thema's)`);

  // --- Navigation -----------------------------------------------------------
  const navCount = await prisma.navigationItem.count();
  if (navCount === 0) {
    for (const n of NAV_DEFAULTS) {
      await prisma.navigationItem.create({ data: n });
    }
    console.log(`✓ Navigatie geseed (${NAV_DEFAULTS.length} items)`);
  } else {
    console.log("• Navigatie bestaat al, overslaan");
  }

  // --- Settings -------------------------------------------------------------
  for (const [key, value] of Object.entries(SETTING_DEFAULTS)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: String(value) },
    });
  }
  console.log("✓ Site-instellingen geseed");

  // --- Blog categories ------------------------------------------------------
  for (let i = 0; i < BLOG_CATEGORY_DEFAULTS.length; i++) {
    const name = BLOG_CATEGORY_DEFAULTS[i];
    await prisma.blogCategory.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name), order: i },
    });
  }
  console.log(`✓ Blogcategorieën geseed (${BLOG_CATEGORY_DEFAULTS.length})`);

  console.log("\nKlaar. Log in op /admin/login met de seed-admin.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
