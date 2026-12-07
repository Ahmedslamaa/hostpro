export const dynamic = "force-dynamic";
/**
 * POST /api/v1/notifications/subscribe
 * Enregistre l'appareil de l'utilisateur connecté pour les notifications push.
 *
 * SECURITY : l'utilisateur et le compte (tenant) proviennent UNIQUEMENT de la
 * session vérifiée (JWT). Les anciens en-têtes x-tenant-id / x-user-id, fournis
 * par le client, permettaient de s'abonner aux notifications d'un autre compte.
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardAndParse } from "@/lib/api-guard";

const SubscriptionSchema = z.object({
  endpoint: z.string().url().max(1000).startsWith("https://"),
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
});

export async function POST(req: NextRequest) {
  const result = await guardAndParse(req, SubscriptionSchema);
  if (result instanceof NextResponse) return result;
  const { ctx, body } = result;

  try {
    // Un endpoint correspond à un navigateur : s'il était lié à un autre
    // utilisateur (connexion d'une autre personne sur le même appareil), il est
    // réattribué à l'utilisateur actuellement connecté.
    await db.pushSubscription.upsert({
      where: { endpoint: body.endpoint },
      update: {
        tenant_id: ctx.tenantId,
        user_id: ctx.auth.sub,
        p256dh: body.keys.p256dh,
        auth: body.keys.auth,
      },
      create: {
        tenant_id: ctx.tenantId,
        user_id: ctx.auth.sub,
        endpoint: body.endpoint,
        p256dh: body.keys.p256dh,
        auth: body.keys.auth,
      },
    });

    // Ne renvoie pas l'abonnement (clés) dans la réponse.
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/v1/notifications/subscribe error:", (error as Error)?.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
