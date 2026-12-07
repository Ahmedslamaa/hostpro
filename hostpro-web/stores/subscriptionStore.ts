"use client";
import { create } from "zustand";
import { hasFeature, getLimit, getPlan, PlanFeatures } from "@/lib/plans";

export interface SubscriptionState {
  plan: string;
  status: string | null;
  trial_end: string | null;
  current_period_end: string | null;
  features: Partial<PlanFeatures>;
  properties_limit: number;
  team_members_limit: number;
  ical_feeds_limit: number;
  /** Vrai une fois le plan réel chargé depuis l'API (évite d'afficher le plan par défaut). */
  loaded: boolean;

  // Actions
  setSubscription: (data: Partial<SubscriptionState>) => void;
  /** Dérive tout l'état depuis un plan connu (`lib/plans.ts` = source de vérité). */
  setFromPlan: (plan: string, status?: string) => void;
  reset: () => void;

  // Helpers réactifs
  can: (feature: keyof PlanFeatures) => boolean;
  limit: (key: "properties_limit" | "team_members_limit" | "ical_feeds_limit") => number;
  isTrialing: () => boolean;
  isActive: () => boolean;
}

// Défaut restrictif par principe de moindre privilège : tant que le vrai plan
// n'a pas été chargé (ou en cas d'échec), l'UI ne doit jamais montrer PLUS
// d'accès que le plan le plus bas. Un défaut "enterprise débloqué" était ici
// avant correction — chaque utilisateur voyait une interface Enterprise
// complète par défaut, indépendamment de son vrai plan.
const DEFAULT: Omit<SubscriptionState, "setSubscription" | "setFromPlan" | "reset" | "can" | "limit" | "isTrialing" | "isActive"> = {
  plan: "trial",
  status: null,
  trial_end: null,
  current_period_end: null,
  features: getPlan("trial").features,
  properties_limit: getPlan("trial").features.properties_limit,
  team_members_limit: getPlan("trial").features.team_members_limit,
  ical_feeds_limit: getPlan("trial").features.ical_feeds_limit,
  loaded: false,
};

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  ...DEFAULT,

  setSubscription: (data) => set((s) => ({ ...s, ...data, loaded: s.loaded || !!data.plan })),

  setFromPlan: (plan, status = "trialing") => {
    const def = getPlan(plan);
    set({
      plan,
      status,
      features: def.features,
      properties_limit: def.features.properties_limit,
      team_members_limit: def.features.team_members_limit,
      ical_feeds_limit: def.features.ical_feeds_limit,
      loaded: true,
    });
  },

  reset: () => set(DEFAULT),

  /** Vérifie si la feature est accessible dans le plan actif */
  can: (feature) => {
    const { features, plan } = get();
    // Priorité : features remontées par l'API, sinon dérivé du plan local
    if (feature in features) return Boolean(features[feature as keyof PlanFeatures]);
    return hasFeature(plan, feature);
  },

  /** Retourne la limite numérique du plan actif */
  limit: (key) => {
    const s = get();
    if (key === "properties_limit")   return s.properties_limit;
    if (key === "team_members_limit") return s.team_members_limit;
    if (key === "ical_feeds_limit")   return s.ical_feeds_limit;
    return getLimit(s.plan, key);
  },

  isTrialing: () => get().status === "trialing",
  isActive:   () => get().plan !== "expired" && ["active", "trialing"].includes(get().status ?? ""),
}));
