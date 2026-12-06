export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireFeature(req, "automation");
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const workflow = await db.workflow.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!workflow) return NextResponse.json({ error: "Automatisation introuvable" }, { status: 404 });

  const runs = await db.workflowRun.findMany({
    where: { workflow_id: params.id },
    orderBy: { created_at: "desc" },
    take: 50,
  });

  return NextResponse.json(runs);
}
