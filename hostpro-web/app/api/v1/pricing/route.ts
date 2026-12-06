export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";
import { computeSuggestedPrice, parsePricingRule, WEEKDAY_LABELS } from "@/lib/pricing";

const FORECAST_DAYS = 14;

export async function GET(req: NextRequest) {
  const guard = await requireFeature(req, "ai_pricing");
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const properties = await db.property.findMany({
    where: { tenant_id: tenantId, status: "active" },
    include: { pricing_rule: true },
    orderBy: { name: "asc" },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const result = properties.map((p) => {
    const basePrice = p.base_price_night ?? 0;
    const rule = parsePricingRule(p.pricing_rule);
    const forecast = Array.from({ length: FORECAST_DAYS }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const explanation = basePrice > 0 ? computeSuggestedPrice(basePrice, date, rule) : null;
      return {
        date: date.toISOString().slice(0, 10),
        weekdayLabel: WEEKDAY_LABELS[(date.getDay() + 6) % 7],
        ...explanation,
      };
    });
    const todaySuggestion = forecast[0];
    return {
      propertyId: p.id,
      name: p.name,
      city: p.city,
      basePrice,
      hasBasePrice: basePrice > 0,
      currentPrice: basePrice,
      suggestedPrice: todaySuggestion?.finalPrice ?? null,
      suggestionDetail: todaySuggestion,
      rule: { min_price: rule.min_price, max_price: rule.max_price, weekday_multipliers: rule.weekday_multipliers, seasons: rule.seasons },
      forecast,
    };
  });

  return NextResponse.json({
    method: "rule_based", // jamais "predictive" / "ai" tant qu'aucun modèle statistique n'est branché
    disclaimer: "Recommandations basées sur des règles configurables (jour de semaine + saisons manuelles). Ce n'est pas un modèle prédictif validé sur données de marché.",
    properties: result,
  });
}
