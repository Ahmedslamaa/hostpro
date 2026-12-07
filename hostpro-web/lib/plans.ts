// ── Miroir exact de app/core/plans.py ─────────────────────────────────────
// Source de vérité côté frontend pour l'affichage et le pré-contrôle UI.

export type PlanId = "trial" | "starter" | "pro" | "enterprise" | "expired";

export interface PlanFeatures {
  // Limites
  properties_limit: number;       // -1 = illimité
  team_members_limit: number;
  ical_feeds_limit: number;
  reservations_export: boolean;
  // Fonctionnalités
  channel_manager: boolean;
  ai_pricing: boolean;
  ai_assistant: boolean;
  advanced_analytics: boolean;
  accounting: boolean;
  automation: boolean;
  api_access: boolean;
  white_label: boolean;
  priority_support: boolean;
  multi_currency: boolean;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  price: number;          // €/mois — ignoré côté affichage si priceLabel est défini
  priceLabel?: string;    // ex. "Sur devis" — prioritaire sur `price` pour l'affichage
  description: string;
  highlight?: boolean;    // plan mis en avant
  features: PlanFeatures;
}

/** Durée de l'essai gratuit, comptée depuis la création du compte. */
export const TRIAL_DAYS = 14;

export const PLANS: Record<PlanId, PlanDefinition> = {
  trial: {
    id: "trial",
    name: "Essai gratuit",
    price: 0,
    description: "14 jours pour explorer HOST PRO",
    features: {
      properties_limit:    2,
      team_members_limit:  2,
      ical_feeds_limit:    1,
      reservations_export: false,
      channel_manager:     true,
      ai_pricing:          false,
      ai_assistant:        false,
      advanced_analytics:  false,
      accounting:          false,
      automation:          false,
      api_access:          false,
      white_label:         false,
      priority_support:    false,
      multi_currency:      false,
    },
  },
  starter: {
    id: "starter",
    name: "Starter",
    price: 69,
    description: "Pour les gestionnaires indépendants",
    features: {
      properties_limit:    5,
      team_members_limit:  3,
      ical_feeds_limit:    2,
      reservations_export: true,
      channel_manager:     true,
      ai_pricing:          false,
      ai_assistant:        false,
      advanced_analytics:  false,
      accounting:          false,
      automation:          true,
      api_access:          false,
      white_label:         false,
      priority_support:    false,
      multi_currency:      false,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 99,
    description: "Pour les agences en croissance",
    highlight: true,
    features: {
      properties_limit:    20,
      team_members_limit:  10,
      ical_feeds_limit:    5,
      reservations_export: true,
      channel_manager:     true,
      ai_pricing:          true,
      ai_assistant:        true,
      advanced_analytics:  true,
      accounting:          true,
      automation:          true,
      api_access:          false,
      white_label:         false,
      priority_support:    false,
      multi_currency:      false,
    },
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price: 0,
    priceLabel: "Sur devis",
    description: "Pour les grandes structures",
    features: {
      properties_limit:    -1,
      team_members_limit:  -1,
      ical_feeds_limit:    -1,
      reservations_export: true,
      channel_manager:     true,
      ai_pricing:          true,
      ai_assistant:        true,
      advanced_analytics:  true,
      accounting:          true,
      automation:          true,
      api_access:          false,
      white_label:         false,
      priority_support:    true,
      multi_currency:      false,
    },
  },
  // Essai terminé ou abonnement inactif : consultation seule, aucune création.
  expired: {
  id: "expired",
  name: "Accès suspendu",
  price: 0,
  description: "Essai terminé ou abonnement inactif",
  features: {
    properties_limit: 0, team_members_limit: 0, ical_feeds_limit: 0,
    reservations_export: false, channel_manager: false, ai_pricing: false, ai_assistant: false,
    advanced_analytics: false, accounting: false, automation: false, api_access: false,
    white_label: false, priority_support: false, multi_currency: false,
  },
  },
};

// ── Helpers ────────────────────────────────────────────────────────────────

/** Date de fin d'essai d'un compte (création + TRIAL_DAYS). */
export function trialEndsAt(createdAt: Date | string): Date {
  return new Date(new Date(createdAt).getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * Plan réellement applicable : un essai dépassé devient "expired".
 * À utiliser partout où l'on décide d'un accès (serveur comme interface).
 */
export function effectivePlan(plan: string | null | undefined, createdAt: Date | string | null | undefined): PlanId {
  const p = (plan && plan in PLANS ? plan : "expired") as PlanId;
  if (p === "trial" && createdAt && Date.now() > trialEndsAt(createdAt).getTime()) return "expired";
  return p;
}

export function getPlan(id: string): PlanDefinition {
  return PLANS[id as PlanId] ?? PLANS.expired;
}

export function hasFeature(plan: string, feature: keyof PlanFeatures): boolean {
  const def = getPlan(plan);
  const val = def.features[feature];
  return typeof val === "boolean" ? val : false;
}

export function getLimit(plan: string, key: "properties_limit" | "team_members_limit" | "ical_feeds_limit"): number {
  return getPlan(plan).features[key];
}

export function formatLimit(limit: number): string {
  return limit === -1 ? "Illimité" : String(limit);
}

/** Retourne le plan suivant (pour l'affichage "passer à Pro") */
export function nextPlan(current: string): PlanDefinition | null {
  if (current === "expired") return PLANS.starter;
  const order: PlanId[] = ["trial", "starter", "pro", "enterprise"];
  const idx = order.indexOf(current as PlanId);
  if (idx === -1 || idx >= order.length - 1) return null;
  return PLANS[order[idx + 1]];
}

/** Liste des fonctionnalités bloquées pour un plan donné */
export function lockedFeatures(plan: string): (keyof PlanFeatures)[] {
  const features = getPlan(plan).features;
  return (Object.keys(features) as (keyof PlanFeatures)[]).filter(k => {
    const v = features[k];
    return typeof v === "boolean" && !v;
  });
}
