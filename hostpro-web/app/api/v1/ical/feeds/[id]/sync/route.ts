export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest } from "@/lib/auth-server";
import { parseICS } from "@/lib/ical";
import { requireWrite } from "@/lib/api-guard";

const FETCH_TIMEOUT_MS = 10_000;

/**
 * Importe les événements d'un flux iCal externe (Airbnb/Booking/Abritel/...)
 * et les reflète en réservations Host Pro. Best-effort par événement : un
 * VEVENT invalide ne bloque pas les autres. Idempotent via la contrainte
 * unique (property_id, external_id) — un import répété met juste à jour les
 * dates, il ne duplique jamais la réservation.
 *
 * Limite connue : ne supprime pas les réservations dont l'événement source a
 * disparu du flux (ex: annulation côté plateforme) — à vérifier manuellement.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;

  const feed = await db.icalFeed.findUnique({
    where: { id: params.id },
    include: { property: { select: { id: true, tenant_id: true } } },
  });
  if (!feed) return NextResponse.json({ error: "Feed introuvable" }, { status: 404 });
  if (feed.property.tenant_id !== auth.tenant_id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (feed.direction !== "import") {
    return NextResponse.json({ error: "Ce flux est en export — rien à importer" }, { status: 400 });
  }

  let text: string;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const res = await fetch(feed.url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
  } catch (e) {
    return NextResponse.json(
      { error: "Impossible de récupérer le flux iCal distant", detail: e instanceof Error ? e.message : "Erreur réseau" },
      { status: 502 }
    );
  }

  const events = parseICS(text);
  let created = 0, updated = 0, failed = 0;

  for (const ev of events) {
    try {
      const nights = Math.max(1, Math.round((new Date(ev.end).getTime() - new Date(ev.start).getTime()) / 86400000));
      const existing = await db.reservation.findFirst({ where: { property_id: feed.property_id, external_id: ev.uid } });
      if (existing) {
        await db.reservation.update({
          where: { id: existing.id },
          data: { check_in: ev.start, check_out: ev.end, nights },
        });
        updated++;
      } else {
        await db.reservation.create({
          data: {
            tenant_id: feed.property.tenant_id,
            property_id: feed.property_id,
            guest_name: ev.summary || "Réservé via " + feed.platform,
            check_in: ev.start,
            check_out: ev.end,
            nights,
            source: feed.platform,
            status: "confirmed",
            external_id: ev.uid,
          },
        });
        created++;
      }
    } catch {
      failed++; // un événement malformé n'interrompt pas l'import des autres
    }
  }

  await db.icalFeed.update({ where: { id: feed.id }, data: { last_sync: new Date() } });

  return NextResponse.json({
    success: true, eventsFound: events.length, created, updated, failed,
    // Alias pour compatibilité avec l'UI Channel Manager
    imported: created + updated, skipped: failed,
  });
}
