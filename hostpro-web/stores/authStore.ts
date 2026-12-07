"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthState {
  user: User | null;
  tenantId: string | null;
  // Signature conservée pour compatibilité des appelants. Les paramètres token
  // sont ignorés : l'authentification vit uniquement dans des cookies httpOnly.
  setAuth: (user: User, access?: string, refresh?: string, tenantId?: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

/** Synchronise le subscriptionStore avec le plan réel du tenant actif.
 *
 * BUG CORRIGÉ : ce code cherchait `user.tenants[].subscription`, une forme que
 * aucune route d'auth ne renvoie jamais (le login/register/`/auth/me` renvoient
 * un `plan` à plat, ex: `{ plan: "starter", ... }`). La correspondance échouait
 * donc systématiquement et tombait sur `reset()` — dont la valeur par défaut
 * était "enterprise" avec tout débloqué : CHAQUE utilisateur, quel que soit son
 * vrai plan, voyait côté client une interface Enterprise complète (même si les
 * appels API réels restaient correctement bloqués côté serveur par
 * `requireFeature`/`requireWithinLimit`, qui relisent le plan en base — ce n'était
 * donc pas une brèche de sécurité, mais un affichage totalement faux). */
function syncSubscription(user: (User & { plan?: string; stripe_status?: string | null; trial_end?: string | null }) | null) {
  if (typeof window === "undefined") return;
  import("@/stores/subscriptionStore").then(({ useSubscriptionStore }) => {
    if (user?.plan) {
      useSubscriptionStore.getState().setFromPlan(user.plan, user.stripe_status ?? "trialing");
      useSubscriptionStore.getState().setSubscription({ trial_end: user.trial_end ?? null });
    } else {
      useSubscriptionStore.getState().reset();
    }
  });
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tenantId: null,
      setAuth: (user, _access, _refresh, tenantId) => {
        // Aucun token stocké côté client : ils restent dans les cookies httpOnly.
        const tid = tenantId ?? null;
        set({ user, tenantId: tid });
        syncSubscription(user);
      },
      logout: () => {
        // Invalide la session serveur (révoque le refresh token + efface les cookies)
        if (typeof window !== "undefined") {
          import("@/lib/api").then(({ api }) =>
            api.post("/auth/logout").catch(() => {})
          );
          localStorage.removeItem("hostpro-auth");
        }
        set({ user: null, tenantId: null });
        import("@/stores/subscriptionStore").then(({ useSubscriptionStore }) =>
          useSubscriptionStore.getState().reset()
        );
      },
      isAuthenticated: () => !!get().user,
    }),
    { name: "hostpro-auth", partialize: (s) => ({ user: s.user, tenantId: s.tenantId }) }
  )
);
