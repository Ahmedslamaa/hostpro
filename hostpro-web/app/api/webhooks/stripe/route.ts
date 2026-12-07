import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe, planFromPriceId } from "@/lib/stripe";
import { db } from "@/lib/db";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }
  if (!WEBHOOK_SECRET) {
    console.error("[stripe/webhook] STRIPE_WEBHOOK_SECRET non configuré");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await req.text();
    event = stripe.webhooks.constructEvent(rawBody, sig, WEBHOOK_SECRET);
  } catch (e) {
    console.error("[stripe/webhook] Signature verification failed:", e);
    return NextResponse.json({ error: "Webhook signature invalid" }, { status: 400 });
  }

  // ── Idempotence — Stripe peut renvoyer le même événement plusieurs fois ──
  // (retries réseau, timeout de notre côté). On enregistre l'id AVANT de
  // traiter ; une violation de contrainte unique = déjà traité, on sort.
  try {
    await db.stripeEvent.create({ data: { id: event.id, type: event.type } });
  } catch {
    return NextResponse.json({ received: true, deduped: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = session.metadata?.tenant_id;
        if (tenantId && session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription as string);
          const periodEnd = (sub as unknown as Record<string, number>).current_period_end;
          const actualPriceId = sub.items.data[0]?.price.id;
          // Source de vérité = le price_id réellement souscrit chez Stripe,
          // pas le metadata (défense en profondeur si jamais désynchronisé).
          const plan = planFromPriceId(actualPriceId) ?? session.metadata?.plan;
          if (!plan) {
            console.error("[stripe/webhook] checkout.session.completed: plan introuvable", {
              tenantId, actualPriceId, metadataPlan: session.metadata?.plan,
            });
            break;
          }
          await db.tenant.update({
            where: { id: tenantId },
            data: {
              plan,
              stripe_subscription_id: sub.id,
              stripe_price_id: actualPriceId,
              stripe_status: sub.status,
              stripe_current_period_end: periodEnd ? new Date(periodEnd * 1000) : null,
            },
          });
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription & { current_period_end?: number };
        const tenantId = sub.metadata?.tenant_id;
        if (tenantId) {
          const isActive = sub.status === "active" || sub.status === "trialing";
          const actualPriceId = sub.items.data[0]?.price.id;
          const resolvedPlan = isActive ? planFromPriceId(actualPriceId) : null;
          await db.tenant.update({
            where: { id: tenantId },
            data: {
              stripe_status: sub.status,
              stripe_price_id: actualPriceId,
              stripe_current_period_end: sub.current_period_end
                ? new Date(sub.current_period_end * 1000)
                : null,
              // Abonnement actif avec un price reconnu → aligne le plan dessus
              // (gère les changements de plan via le portail client Stripe).
              // Sinon (annulé, impayé, price inconnu) → accès suspendu
              // (lecture seule), jamais un plan payant offert.
              plan: isActive ? (resolvedPlan ?? undefined) : "expired",
            },
          });
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice & {
          subscription_details?: { metadata?: Record<string, string> };
        };
        const tenantId = invoice.subscription_details?.metadata?.tenant_id;
        if (tenantId) {
          await db.tenant.update({
            where: { id: tenantId },
            data: { stripe_status: "past_due" },
          });
        }
        break;
      }

      case "invoice.payment_succeeded": {
        // Reprise après échec de paiement — Stripe réactive automatiquement
        // la subscription ; on resynchronise sans attendre le prochain
        // customer.subscription.updated pour une réactivation plus rapide.
        const invoice = event.data.object as Stripe.Invoice & {
          subscription_details?: { metadata?: Record<string, string> };
        };
        const tenantId = invoice.subscription_details?.metadata?.tenant_id;
        if (tenantId) {
          await db.tenant.update({
            where: { id: tenantId },
            data: { stripe_status: "active" },
          });
        }
        break;
      }

      default:
        break;
    }
  } catch (e) {
    console.error(`[stripe/webhook] Error processing ${event.type}:`, e);
    // L'événement reste marqué "traité" (StripeEvent déjà inséré) pour éviter
    // une boucle de retries infinie sur une erreur permanente ; visible dans
    // les logs pour investigation manuelle.
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
