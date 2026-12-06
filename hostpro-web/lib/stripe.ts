import Stripe from "stripe";

// Create Stripe instance with test key if secret key is not available (for build time)
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  apiVersion: "2026-04-22.dahlia",
  typescript: true,
});

// Price IDs — set in env, one per plan tier
export const PRICE_IDS = {
  starter:    process.env.STRIPE_PRICE_STARTER    ?? "",
  pro:        process.env.STRIPE_PRICE_PRO        ?? "",
  enterprise: process.env.STRIPE_PRICE_ENTERPRISE ?? "",
} as const;

export type PlanTier = keyof typeof PRICE_IDS;

/**
 * Déduit le plan à partir du price_id réellement facturé par Stripe — source
 * de vérité plus sûre que de se fier à un metadata potentiellement obsolète.
 * Retourne null si le price_id ne correspond à aucun plan connu.
 */
export function planFromPriceId(priceId: string | undefined | null): PlanTier | null {
  if (!priceId) return null;
  const entry = (Object.entries(PRICE_IDS) as [PlanTier, string][]).find(
    ([, id]) => id && id === priceId
  );
  return entry ? entry[0] : null;
}
