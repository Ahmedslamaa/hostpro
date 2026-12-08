export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { icalToken } from "@/lib/ical-token";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";
import { z } from "zod";
import { requireWrite, getTenantPlan } from "@/lib/api-guard";
import { getLimit } from "@/lib/plans";

const FeedSchema = z.object({
  property_id: z.string().min(1),
  platform: z.string().min(1).max(50),
  url: z.string().url(),
  direction: z.enum(["import", "export"]).default("import"),
});

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const tenantId = getTenantId(req, auth);

  const { searchParams } = req.nextUrl;
  const property_id = searchParams.get("property_id");

  const feeds = await db.icalFeed.findMany({
    where: {
      property: { tenant_id: tenantId },
      ...(property_id ? { property_id } : {}),
    },
    orderBy: { created_at: "desc" },
  });
  // Jeton d'export iCal (lien secret à coller dans Airbnb, Booking…) — calculé côté serveur.
  return NextResponse.json(feeds.map((f) => ({ ...f, export_token: icalToken(f.property_id) })));
}

export async function POST(req: NextRequest) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const raw = await req.json().catch(() => null);
  const parsed = FeedSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation échouée", details: parsed.error.errors }, { status: 400 });
  }
  const body = parsed.data;

  // Anti-IDOR : la propriété ciblée doit appartenir au tenant du JWT.
  const property = await db.property.findFirst({ where: { id: body.property_id, tenant_id: tenantId } });
  if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });

  // Limite de l'abonnement : nombre de calendriers synchronisés par logement.
  const limit = getLimit(await getTenantPlan(tenantId), "ical_feeds_limit");
  if (limit !== -1) {
    const count = await db.icalFeed.count({ where: { property_id: body.property_id } });
    if (count >= limit) {
      return NextResponse.json(
        { error: `Votre offre permet ${limit} calendrier(s) synchronisé(s) par logement. Passez à l'offre supérieure pour en ajouter.`, upgrade_required: true, limit },
        { status: 403 }
      );
    }
  }

  const feed = await db.icalFeed.create({
    data: { property_id: body.property_id, platform: body.platform, url: body.url, direction: body.direction },
  });
  return NextResponse.json(feed, { status: 201 });
}
