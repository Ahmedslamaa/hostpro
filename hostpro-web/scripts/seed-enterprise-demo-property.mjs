/**
 * Seed d'une propriété de démonstration "showcase" pour le compte
 * demo.enterprise@hostpro.fr — connectée à 4 plateformes (Airbnb, Booking,
 * Abritel/VRBO, TripAdvisor) + réservations directes, avec un historique de
 * réservations réparties sur tous les canaux, une fiche de conformité
 * complète et des tâches associées.
 *
 * Objectif : avoir un exemple concret et impressionnant à montrer en direct
 * (jury / démo) illustrant le channel manager, le calendrier unifié, les
 * réservations multi-canal, la conformité et le tableau de bord.
 *
 * Usage : DATABASE_URL=... node scripts/seed-enterprise-demo-property.mjs
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const TENANT_SLUG = "demo-enterprise";

function iso(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const tenant = await db.tenant.findUnique({ where: { slug: TENANT_SLUG } });
  if (!tenant) {
    console.error(`Tenant "${TENANT_SLUG}" introuvable — lancer d'abord scripts/seed-demo.mjs`);
    process.exit(1);
  }
  console.log(`Tenant trouvé : ${tenant.name} (${tenant.id})`);

  // ── 1. Nettoyage : supprime l'éventuelle propriété showcase précédente ──
  const existing = await db.property.findFirst({
    where: { tenant_id: tenant.id, name: "Villa Bellevue — Cannes" },
  });
  if (existing) {
    console.log("Propriété showcase existante trouvée, suppression pour re-seed propre…");
    await db.reservation.deleteMany({ where: { property_id: existing.id } });
    await db.task.deleteMany({ where: { property_id: existing.id } });
    await db.icalFeed.deleteMany({ where: { property_id: existing.id } });
    await db.complianceRecord.deleteMany({ where: { property_id: existing.id } });
    await db.propertyPhoto.deleteMany({ where: { property_id: existing.id } });
    await db.property.delete({ where: { id: existing.id } });
  }

  // ── 2. Création de la propriété vitrine ──────────────────────────────
  const property = await db.property.create({
    data: {
      tenant_id: tenant.id,
      name: "Villa Bellevue — Cannes",
      description:
        "Villa contemporaine avec piscine à débordement et vue mer panoramique, à 10 minutes du Palais des Festivals. " +
        "Idéale pour séjours haut de gamme, entièrement connectée sur 4 canaux de distribution.",
      property_type: "villa",
      status: "active",
      address: "14 Avenue du Roi Albert Ier",
      city: "Cannes",
      postal_code: "06400",
      country: "FR",
      max_guests: 10,
      bedrooms: 5,
      bathrooms: 4,
      surface_m2: 280,
      base_price_night: 890,
      cleaning_fee: 180,
      security_deposit: 3000,
      min_stay_nights: 3,
      check_in_time: "16:00",
      check_out_time: "11:00",
      amenities: JSON.stringify([
        "Piscine à débordement", "Vue mer", "Climatisation", "Wifi fibre",
        "Parking privé", "Jacuzzi", "Cuisine équipée", "Salle de sport",
        "Cave à vin", "Portail automatique",
      ]),
    },
  });
  console.log(`✓ Propriété créée : ${property.name} (${property.id})`);

  // ── 3. Connexion aux 4 plateformes (flux iCal actifs, sync récente) ──
  const now = new Date();
  const feeds = [
    { platform: "airbnb", url: "https://www.airbnb.fr/calendar/ical/00000001.ics?s=demo_airbnb_key", minAgo: 6 },
    { platform: "booking", url: "https://admin.booking.com/hotel/hoteladmin/ical.html?demo=booking_key", minAgo: 14 },
    { platform: "abritel", url: "https://www.abritel.fr/icalendar/00000001.ics?nonce=demo_abritel", minAgo: 22 },
    { platform: "tripadvisor", url: "https://www.tripadvisor.fr/Rentals/ical/00000001.ics?demo=trip", minAgo: 41 },
  ];
  for (const f of feeds) {
    await db.icalFeed.create({
      data: {
        property_id: property.id,
        platform: f.platform,
        url: f.url,
        direction: "import",
        is_active: true,
        last_sync: new Date(now.getTime() - f.minAgo * 60_000),
      },
    });
  }
  console.log(`✓ ${feeds.length} plateformes connectées (Airbnb, Booking, Abritel/VRBO, TripAdvisor)`);

  // ── 4. Fiche de conformité complète et à jour ────────────────────────
  await db.complianceRecord.create({
    data: {
      property_id: property.id,
      registration_number: "0640012345678",
      registration_city: "Cannes",
      registration_expiry: iso(320),
      nuitees_year: 84,
      nuitees_limit: 120,
      nuitees_alert_at: 96,
      current_year: new Date().getFullYear(),
      dpe_class: "C",
      dpe_expiry: iso(1200),
      fiscal_regime: "reel",
      siret: "88412345600018",
      is_compliant: true,
      alerts: JSON.stringify([]),
    },
  });
  console.log("✓ Conformité complète (enregistrement, DPE, régime fiscal, SIRET)");

  // ── 5. Réservations réparties sur les 4 canaux + direct ──────────────
  const reservations = [
    // Passées (historique)
    { name: "Sophie Bergman", email: "sophie.bergman@example.com", nat: "SE", source: "airbnb", ci: -42, nights: 7, adults: 4, children: 2, amount: 6930, status: "confirmed" },
    { name: "Marco Ferrari", email: "marco.ferrari@example.it", nat: "IT", source: "booking", ci: -28, nights: 5, adults: 6, children: 0, amount: 4950, status: "confirmed" },
    { name: "James Whitfield", email: "j.whitfield@example.co.uk", nat: "GB", source: "direct", ci: -18, nights: 4, adults: 3, children: 1, amount: 3960, status: "confirmed" },
    // En cours / imminentes
    { name: "Anaïs Delcroix", email: "anais.delcroix@example.fr", nat: "FR", source: "abritel", ci: -2, nights: 6, adults: 5, children: 0, amount: 5940, status: "confirmed" },
    // À venir
    { name: "Hiroshi Tanaka", email: "h.tanaka@example.jp", nat: "JP", source: "tripadvisor", ci: 5, nights: 8, adults: 2, children: 0, amount: 7480, status: "confirmed" },
    { name: "Elena Popescu", email: "elena.popescu@example.ro", nat: "RO", source: "airbnb", ci: 15, nights: 4, adults: 4, children: 2, amount: 3960, status: "confirmed" },
    { name: "David Cohen", email: "david.cohen@example.com", nat: "IL", source: "booking", ci: 24, nights: 10, adults: 8, children: 0, amount: 9900, status: "confirmed" },
    { name: "Claire Dubosc", email: "claire.dubosc@example.fr", nat: "FR", source: "direct", ci: 35, nights: 5, adults: 4, children: 1, amount: 4950, status: "pending" },
    { name: "Liam O'Connor", email: "liam.oconnor@example.ie", nat: "IE", source: "abritel", ci: 48, nights: 7, adults: 6, children: 0, amount: 6930, status: "confirmed" },
  ];

  let created = 0;
  for (const r of reservations) {
    const checkIn = iso(r.ci);
    const checkOut = iso(r.ci + r.nights);
    const cleaning = 180;
    await db.reservation.create({
      data: {
        tenant_id: tenant.id,
        property_id: property.id,
        guest_name: r.name,
        guest_email: r.email,
        guest_nationality: r.nat,
        check_in: checkIn,
        check_out: checkOut,
        nights: r.nights,
        adults: r.adults,
        children: r.children,
        total_amount: r.amount,
        cleaning_fee: cleaning,
        net_revenue: r.amount - cleaning - Math.round(r.amount * (r.source === "booking" ? 0.15 : r.source === "abritel" ? 0.08 : r.source === "airbnb" ? 0.03 : 0)),
        source: r.source,
        status: r.status,
        reference: `VB-${new Date().getFullYear()}-${String(created + 1).padStart(3, "0")}`,
      },
    });
    created++;
  }
  console.log(`✓ ${created} réservations créées (Airbnb, Booking, Abritel, TripAdvisor, Direct)`);

  // ── 6. Tâches opérationnelles liées (ménage avant les prochaines arrivées) ──
  const tasks = [
    { title: "Ménage complet avant arrivée Anaïs Delcroix", type: "cleaning", due: -3, priority: "urgent", status: "done" },
    { title: "Ménage complet avant arrivée Hiroshi Tanaka", type: "cleaning", due: 4, priority: "high", status: "pending" },
    { title: "Vérification jacuzzi & piscine", type: "maintenance", due: 4, priority: "normal", status: "pending" },
    { title: "Réapprovisionnement kit bienvenue (vin, fleurs)", type: "restock", due: 4, priority: "normal", status: "pending" },
    { title: "Ménage complet avant arrivée Elena Popescu", type: "cleaning", due: 14, priority: "normal", status: "pending" },
  ];
  for (const t of tasks) {
    await db.task.create({
      data: {
        tenant_id: tenant.id,
        property_id: property.id,
        title: t.title,
        type: t.type,
        status: t.status,
        priority: t.priority,
        due_date: iso(t.due),
        completed_at: t.status === "done" ? new Date() : null,
      },
    });
  }
  console.log(`✓ ${tasks.length} tâches opérationnelles créées`);

  console.log("\n✅ Propriété vitrine prête pour la démo au jury :");
  console.log(`   → Se connecter avec demo.enterprise@hostpro.fr / Demo1234!`);
  console.log(`   → Voir : Channel Manager, Calendrier, Réservations, Conformité, Tâches`);
}

main()
  .catch((e) => {
    console.error("Erreur seed :", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
