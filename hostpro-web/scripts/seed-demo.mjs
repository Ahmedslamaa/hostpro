/**
 * Seed script — crée les 3 comptes démo si ils n'existent pas déjà.
 * Usage : node scripts/seed-demo.mjs
 * Nécessite DATABASE_URL dans l'environnement.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const DEMO_PASSWORD = "Demo1234!";

const DEMO_ACCOUNTS = [
  {
    email: "demo.starter@hostpro.fr",
    full_name: "Démo Starter",
    plan: "starter",
    slug: "demo-starter",
    tenantName: "HostPro Démo Starter",
  },
  {
    email: "demo.pro@hostpro.fr",
    full_name: "Démo Pro",
    plan: "pro",
    slug: "demo-pro",
    tenantName: "HostPro Démo Pro",
  },
  {
    email: "demo.enterprise@hostpro.fr",
    full_name: "Démo Enterprise",
    plan: "enterprise",
    slug: "demo-enterprise",
    tenantName: "HostPro Démo Enterprise",
  },
];

async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 12);
  console.log("Hashing password…");

  for (const account of DEMO_ACCOUNTS) {
    console.log(`\nTraitement de ${account.email}…`);

    // Vérifier si l'utilisateur existe déjà
    const existing = await db.user.findUnique({ where: { email: account.email } });
    if (existing) {
      console.log(`  → Utilisateur déjà existant (id: ${existing.id}), skip.`);
      continue;
    }

    // Créer le tenant
    let tenant = await db.tenant.findUnique({ where: { slug: account.slug } });
    if (!tenant) {
      tenant = await db.tenant.create({
        data: {
          name: account.tenantName,
          slug: account.slug,
          plan: account.plan,
          is_active: true,
          stripe_status: "active",
        },
      });
      console.log(`  → Tenant créé (id: ${tenant.id})`);
    } else {
      console.log(`  → Tenant existant (id: ${tenant.id})`);
    }

    // Créer l'utilisateur
    const user = await db.user.create({
      data: {
        email: account.email,
        full_name: account.full_name,
        password_hash: hash,
        is_active: true,
        gdpr_consent_at: new Date(),
        email_verified_at: new Date(),
      },
    });
    console.log(`  → Utilisateur créé (id: ${user.id})`);

    // Lier user ↔ tenant avec rôle admin
    await db.userTenant.create({
      data: {
        user_id: user.id,
        tenant_id: tenant.id,
        role: "admin",
        is_active: true,
      },
    });
    console.log(`  → UserTenant lié (role: admin)`);
  }

  console.log("\n✓ Seed terminé avec succès !");
}

main()
  .catch((e) => {
    console.error("Erreur seed :", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
