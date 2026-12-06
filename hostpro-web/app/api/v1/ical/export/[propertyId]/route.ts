export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateICS } from "@/lib/ical";

/**
 * Export public (sans authentification) — convention standard pour les flux
 * iCal : Airbnb/Booking/Abritel récupèrent cette URL sans en-tête d'auth.
 * Volontairement minimal : seules les dates sont exposées (aucun nom de
 * voyageur, email, téléphone ni montant) pour limiter la casse si l'URL
 * (un id de propriété — difficile à deviner mais pas un secret cryptographique)
 * fuite vers un tiers non prévu.
 */
export async function GET(_req: NextRequest, { params }: { params: { propertyId: string } }) {
  const property = await db.property.findUnique({ where: { id: params.propertyId }, select: { id: true, name: true } });
  if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });

  const reservations = await db.reservation.findMany({
    where: { property_id: property.id, status: { in: ["confirmed", "pending"] } },
    select: { id: true, check_in: true, check_out: true },
  });

  const ics = generateICS(
    reservations.map((r) => ({ uid: `hostpro-${r.id}@hostpro.fr`, start: r.check_in, end: r.check_out, summary: "Réservé (HostPro)" })),
    `HostPro — ${property.name}`
  );

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="hostpro-${property.id}.ics"`,
      "Cache-Control": "public, max-age=900", // 15 min, cohérent avec la cadence de sync annoncée
    },
  });
}
