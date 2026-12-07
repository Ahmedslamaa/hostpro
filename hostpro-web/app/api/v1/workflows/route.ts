export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFeature } from "@/lib/api-guard";
import { z } from "zod";

// Seul couple réellement exécuté par lib/workflows.ts — toute autre valeur
// serait une règle enregistrée qui ne s'exécute jamais, ce que le projet interdit.
const SUPPORTED_TRIGGERS = ["reservation_confirmed"] as const;
const SUPPORTED_ACTIONS = ["create_cleaning_task"] as const;

const WorkflowSchema = z.object({
  name: z.string().min(1).max(200),
  trigger: z.enum(SUPPORTED_TRIGGERS),
  action: z.enum(SUPPORTED_ACTIONS),
  property_id: z.string().nullable().optional(),
});

export async function GET(req: NextRequest) {
  const guard = await requireFeature(req, "automation");
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const workflows = await db.workflow.findMany({
    where: { tenant_id: tenantId },
    include: {
      _count: { select: { runs: true } },
      runs: { orderBy: { created_at: "desc" }, take: 1 },
    },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json(
    workflows.map((w) => ({
      id: w.id,
      name: w.name,
      trigger: w.trigger,
      action: w.action,
      enabled: w.enabled,
      property_id: w.property_id,
      runsCount: w._count.runs,
      lastRun: w.runs[0]?.created_at ?? null,
      lastRunStatus: w.runs[0]?.status ?? null,
    }))
  );
}

export async function POST(req: NextRequest) {
  const guard = await requireFeature(req, "automation", { minRole: "manager", write: true });
  if (guard instanceof NextResponse) return guard;
  const { tenantId } = guard;

  const raw = await req.json().catch(() => null);
  const parsed = WorkflowSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation échouée", details: parsed.error.errors }, { status: 400 });
  }
  const body = parsed.data;

  if (body.property_id) {
    // Anti-IDOR : la propriété ciblée doit appartenir au tenant du JWT.
    const property = await db.property.findFirst({ where: { id: body.property_id, tenant_id: tenantId } });
    if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 404 });
  }

  const workflow = await db.workflow.create({
    data: {
      tenant_id: tenantId,
      name: body.name,
      trigger: body.trigger,
      action: body.action,
      property_id: body.property_id ?? null,
    },
  });

  return NextResponse.json(workflow, { status: 201 });
}
