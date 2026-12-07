export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";
import { requireWrite } from "@/lib/api-guard";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const existing = await db.task.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Tâche introuvable" }, { status: 404 });

  const data = await req.json();
  const task = await db.task.update({
    where: { id: params.id },
    data: {
      title: data.title,
      status: data.status,
      priority: data.priority,
      due_date: data.due_date,
      assigned_to: data.assigned_to,
      notes: data.notes,
      completed_at: data.status === "done" ? new Date() : undefined,
    },
  });
  return NextResponse.json(task);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req);
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const existing = await db.task.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Tâche introuvable" }, { status: 404 });

  await db.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
