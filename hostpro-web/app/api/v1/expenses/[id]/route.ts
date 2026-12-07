export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireFeature(req, "accounting", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const existing = await db.expense.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Dépense introuvable" }, { status: 404 });

  await db.expense.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
