export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireFeature(req, "automation", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const existing = await db.workflow.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Automatisation introuvable" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const workflow = await db.workflow.update({
    where: { id: params.id },
    data: { enabled: typeof body.enabled === "boolean" ? body.enabled : undefined },
  });
  return NextResponse.json(workflow);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireFeature(req, "automation", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const existing = await db.workflow.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Automatisation introuvable" }, { status: 404 });

  await db.workflow.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
