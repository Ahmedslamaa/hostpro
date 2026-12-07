export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest } from "@/lib/auth-server";
import { parseICS } from "@/lib/ical";
import { requireWrite } from "@/lib/api-guard";

const FETCH_TIMEOUT_MS = 10_000;

async function syncOneFeed(feed: { id: string; url: string; property_id: string; platform: string; property: { tenant_id: string } }) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const res = await fetch(feed.url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return { feedId: feed.id, ok: false, error: `HTTP ${res.status}` };
    const events = parseICS(await res.text());
    let created = 0, updated = 0;
    for (const ev of events) {
      const nights = Math.max(1, Math.round((new Date(ev.end).getTime() - new Date(ev.start).getTime()) / 86400000));
      const existing = await db.reservation.findFirst({ where: { property_id: feed.property_id, external_id: ev.uid } });
      if (existing) {
        await db.reservation.update({ where: { id: existing.id }, data: { check_in: ev.start, check_out: ev.end, nights } });
        updated++;
      } else {
        await db.reservation.create({
          data: {
            tenant_id: feed.property.tenant_id, property_id: feed.property_id,
            guest_name: ev.summary || "Réservé via " + feed.platform,
            check_in: ev.start, check_out: ev.end, nights,
            source: feed.platform, status: "confirmed", external_id: ev.uid,
          },
        });
        created++;
      }
    }
    await db.icalFeed.update({ where: { id: feed.id }, data: { last_sync: new Date() } });
    return { feedId: feed.id, ok: true, created, updated };
  } catch (e) {
    return { feedId: feed.id, ok: false, error: e instanceof Error ? e.message : "Erreur réseau" };
  }
}

/**
 * Déclenchée soit par le bouton "Synchroniser tout" d'un tenant authentifié
 * (ne traite que ses propres flux), soit par le cron Vercel (CRON_SECRET,
 * traite tous les flux actifs tous tenants — voir vercel.json).
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isCron = !!cronSecret && authHeader === `Bearer ${cronSecret}`;

  let feeds;
  if (isCron) {
    feeds = await db.icalFeed.findMany({ where: { direction: "import", is_active: true }, include: { property: { select: { tenant_id: true } } } });
  } else {
    const w = await requireWrite(req);
    if (w instanceof NextResponse) return w;
    const auth = w.auth;
    feeds = await db.icalFeed.findMany({
      where: { direction: "import", is_active: true, property: { tenant_id: auth.tenant_id } },
      include: { property: { select: { tenant_id: true } } },
    });
  }

  const results = await Promise.all(feeds.map((f) => syncOneFeed(f)));
  return NextResponse.json({ synced: results.length, results });
}
