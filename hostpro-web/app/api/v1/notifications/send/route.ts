export const dynamic = "force-dynamic";
/**
 * POST /api/v1/notifications/send
 * Envoie une notification push aux administrateurs du compte de l'utilisateur connecté.
 *
 * SECURITY : le compte (tenant) provient UNIQUEMENT de la session vérifiée (JWT),
 * jamais d'un en-tête client. Réservé aux rôles manager et admin. L'ancien en-tête
 * x-tenant-id permettait à n'importe qui d'envoyer des notifications à un autre compte.
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendPushToUser } from "@/lib/push";
import { db } from "@/lib/db";
import { guardAndParse } from "@/lib/api-guard";

const SendSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
  threadId: z.string().max(100).regex(/^[A-Za-z0-9_-]+$/).optional(),
  guestName: z.string().max(120).optional(),
});

export async function POST(req: NextRequest) {
  const result = await guardAndParse(req, SendSchema, { minRole: "manager" });
  if (result instanceof NextResponse) return result;
  const { ctx, body } = result;
  const { title, threadId } = body;

  try {
    const userTenants = await db.userTenant.findMany({
      where: { tenant_id: ctx.tenantId, role: "admin", is_active: true },
      select: { user_id: true },
    });

    if (!userTenants.length) {
      return NextResponse.json({ success: true, sent: 0 });
    }

    let sent = 0;
    await Promise.allSettled(
      userTenants.map(async ({ user_id }) => {
        try {
          await sendPushToUser(
            user_id,
            title,
            body.body,
            threadId ? `/messages?thread=${threadId}` : "/messages"
          );
          sent++;
        } catch (err) {
          console.error("Push failed:", (err as Error)?.message);
        }
      })
    );

    return NextResponse.json({ success: true, sent });
  } catch (error) {
    console.error("POST /api/v1/notifications/send error:", (error as Error)?.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
