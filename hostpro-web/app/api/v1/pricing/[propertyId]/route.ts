export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";

/** Met à jour la règle de tarification d'une propriété (min/max, multiplicateurs, saisons). */
export async function PATCH(req: NextRequest, { params }: { params: { propertyId: string } }) {
  const guard = await requireFeature(req, "ai_pricing", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  // Anti-IDOR : la propriété doit appartenir au tenant du JWT.
  const property = await db.property.findFirst({ where: { id: params.propertyId, tenant_id: tenantId } });
  if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });

  const minPrice = body.min_price != null ? Number(body.min_price) : null;
  const maxPrice = body.max_price != null ? Number(body.max_price) : null;
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    return NextResponse.json({ error: "Le prix minimum doit être inférieur au prix maximum" }, { status: 400 });
  }

  let weekdayMultipliers: number[] = [1, 1, 1, 1, 1, 1, 1];
  if (Array.isArray(body.weekday_multipliers) && body.weekday_multipliers.length === 7) {
    weekdayMultipliers = body.weekday_multipliers.map((n: unknown) => {
      const v = Number(n);
      return Number.isFinite(v) && v > 0 ? v : 1;
    });
  }

  let seasons: unknown[] = [];
  if (Array.isArray(body.seasons)) {
    seasons = body.seasons.filter(
      (s: unknown): s is Record<string, unknown> =>
        typeof s === "object" && s !== null &&
        typeof (s as Record<string, unknown>).start === "string" &&
        typeof (s as Record<string, unknown>).end === "string" &&
        typeof (s as Record<string, unknown>).multiplier === "number"
    );
  }

  const rule = await db.pricingRule.upsert({
    where: { property_id: params.propertyId },
    create: {
      property_id: params.propertyId,
      min_price: minPrice,
      max_price: maxPrice,
      weekday_multipliers: JSON.stringify(weekdayMultipliers),
      seasons: JSON.stringify(seasons),
    },
    update: {
      min_price: minPrice,
      max_price: maxPrice,
      weekday_multipliers: JSON.stringify(weekdayMultipliers),
      seasons: JSON.stringify(seasons),
    },
  });

  return NextResponse.json(rule);
}

/** Applique manuellement le prix suggéré du jour comme nouveau prix de base — jamais automatique. */
export async function POST(req: NextRequest, { params }: { params: { propertyId: string } }) {
  const guard = await requireFeature(req, "ai_pricing", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const property = await db.property.findFirst({ where: { id: params.propertyId, tenant_id: tenantId } });
  if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const newPrice = Number(body.price);
  if (!Number.isFinite(newPrice) || newPrice <= 0) {
    return NextResponse.json({ error: "Prix invalide" }, { status: 400 });
  }

  const updated = await db.property.update({
    where: { id: params.propertyId },
    data: { base_price_night: newPrice },
  });

  return NextResponse.json({ success: true, base_price_night: updated.base_price_night });
}
