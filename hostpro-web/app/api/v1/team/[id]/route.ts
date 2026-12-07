export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";
import { requireWrite } from "@/lib/api-guard";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req, { minRole: "admin" });
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  // Anti-IDOR / anti-escalade : le membre ciblé doit appartenir au même tenant
  // que l'admin — sans ce filtre, un admin d'un tenant pouvait changer le rôle
  // d'un membre de n'importe quel AUTRE tenant en devinant un id.
  const existing = await db.userTenant.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Membre introuvable" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const role = body?.role;
  // Seuls les rôles connus sont acceptés (une valeur arbitraire créerait un rôle
  // incohérent avec les contrôles d'accès).
  if (!["admin", "manager", "viewer"].includes(role)) {
    return NextResponse.json({ error: "Rôle invalide" }, { status: 400 });
  }
  // Un admin ne peut pas se rétrograder lui-même (évite un compte sans admin).
  if (existing.user_id === auth.sub && role !== "admin") {
    return NextResponse.json({ error: "Vous ne pouvez pas modifier votre propre rôle" }, { status: 400 });
  }
  const member = await db.userTenant.update({
    where: { id: params.id },
    data: { role },
    select: { id: true, user_id: true, role: true, is_active: true },
  });
  return NextResponse.json(member);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const w = await requireWrite(req, { minRole: "admin" });
  if (w instanceof NextResponse) return w;
  const auth = w.auth;
  const tenantId = getTenantId(req, auth);

  const existing = await db.userTenant.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Membre introuvable" }, { status: 404 });

  await db.userTenant.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
