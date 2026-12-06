/**
 * Moteur de tarification — règles explicites (jour de semaine + saisons
 * configurées manuellement), PAS un modèle prédictif. Toute recommandation
 * doit rester traçable jusqu'à la règle qui l'a produite.
 */

export interface Season {
  start: string; // "MM-DD"
  end: string;   // "MM-DD"
  multiplier: number;
  label: string;
}

export interface PricingRuleData {
  min_price: number | null;
  max_price: number | null;
  weekday_multipliers: number[]; // [Lun..Dim]
  seasons: Season[];
}

export function parsePricingRule(raw: {
  min_price: number | null;
  max_price: number | null;
  weekday_multipliers: string;
  seasons: string;
} | null): PricingRuleData {
  let weekday_multipliers = [1, 1, 1, 1, 1, 1, 1];
  let seasons: Season[] = [];
  try {
    if (raw?.weekday_multipliers) {
      const parsed = JSON.parse(raw.weekday_multipliers);
      if (Array.isArray(parsed) && parsed.length === 7) weekday_multipliers = parsed;
    }
  } catch {
    // reste sur la valeur par défaut si JSON invalide
  }
  try {
    if (raw?.seasons) {
      const parsed = JSON.parse(raw.seasons);
      if (Array.isArray(parsed)) seasons = parsed;
    }
  } catch {
    // reste sur [] si JSON invalide
  }
  return { min_price: raw?.min_price ?? null, max_price: raw?.max_price ?? null, weekday_multipliers, seasons };
}

function isDateInSeason(date: Date, season: Season): boolean {
  const mmdd = (d: Date) => `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const target = mmdd(date);
  // Comparaison lexicographique sur MM-DD — gère les saisons ne traversant pas le 31/12.
  // Une saison traversant le nouvel an (ex: 12-20 → 01-10) nécessite start > end.
  if (season.start <= season.end) {
    return target >= season.start && target <= season.end;
  }
  return target >= season.start || target <= season.end;
}

export interface PriceExplanation {
  basePrice: number;
  weekdayMultiplier: number;
  seasonMultiplier: number;
  seasonLabel: string | null;
  rawPrice: number;
  finalPrice: number;
  clampedMin: boolean;
  clampedMax: boolean;
}

/** Calcule le prix suggéré pour une date donnée, avec le détail du calcul. */
export function computeSuggestedPrice(basePrice: number, date: Date, rule: PricingRuleData): PriceExplanation {
  const weekdayIndex = (date.getDay() + 6) % 7; // JS: 0=Dim → on veut 0=Lun
  const weekdayMultiplier = rule.weekday_multipliers[weekdayIndex] ?? 1;

  let seasonMultiplier = 1;
  let seasonLabel: string | null = null;
  for (const season of rule.seasons) {
    if (isDateInSeason(date, season)) {
      seasonMultiplier = season.multiplier;
      seasonLabel = season.label;
      break; // première saison correspondante — pas de cumul entre saisons
    }
  }

  const rawPrice = basePrice * weekdayMultiplier * seasonMultiplier;
  let finalPrice = rawPrice;
  let clampedMin = false;
  let clampedMax = false;
  if (rule.min_price != null && finalPrice < rule.min_price) {
    finalPrice = rule.min_price;
    clampedMin = true;
  }
  if (rule.max_price != null && finalPrice > rule.max_price) {
    finalPrice = rule.max_price;
    clampedMax = true;
  }

  return {
    basePrice,
    weekdayMultiplier,
    seasonMultiplier,
    seasonLabel,
    rawPrice: Math.round(rawPrice * 100) / 100,
    finalPrice: Math.round(finalPrice * 100) / 100,
    clampedMin,
    clampedMax,
  };
}

export const WEEKDAY_LABELS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
