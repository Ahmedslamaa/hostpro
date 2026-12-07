export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";
import { runWorkflowsForTrigger } from "@/lib/workflows";
import { requireWrite } from "@/lib/api-guard";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const tenantId = getTenantId(req, auth);

  // Anti-IDOR : scoper par tenant_id — sans ce filtre, n'importe quel tenant
  // authentifié pouvait lire la réservation d'un autre tenant en devinant l'id.
  const res = await db.reservation.findFirst({
    where: { id: params.id, tenant_id: tenantId },
    include: { property: true },
  });
  return res ? NextResponse.json(res) : NextResponse.json({ error: "Introuvable" }, { status: 404 });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const existing = await db.reservation.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const data = await req.json();
  const reservation = await db.reservation.update({
    where: { id: params.id },
    data: {
      status: data.status,
      guest_name: data.guest_name,
      guest_email: data.guest_email,
      total_amount: data.total_amount ? parseFloat(data.total_amount) : undefined,
      payment_status: data.payment_status,
      notes_internal: data.notes_internal,
    },
  });

  // Déclenche les automatisations "réservation confirmée" si le statut passe à
  // confirmed (ex: pending → confirmed) — best-effort : une erreur ici ne doit
  // jamais faire échouer la mise à jour de la réservation elle-même.
  if (data.status === "confirmed" && existing.status !== "confirmed") {
    try {
      await runWorkflowsForTrigger(tenantId, "reservation_confirmed", reservation);
    } catch (e) {
      console.error("[reservations/patch] échec exécution automatisations", e instanceof Error ? e.message : e);
    }
  }

  return NextResponse.json(reservation);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const existing = await db.reservation.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  await db.reservation.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
