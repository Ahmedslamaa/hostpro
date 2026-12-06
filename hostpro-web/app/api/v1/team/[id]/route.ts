export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest, getTenantId } from "@/lib/auth-server";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth || auth.role !== "admin") return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const tenantId = getTenantId(req, auth);

  // Anti-IDOR / anti-escalade : le membre ciblé doit appartenir au même tenant
  // que l'admin — sans ce filtre, un admin d'un tenant pouvait changer le rôle
  // d'un membre de n'importe quel AUTRE tenant en devinant un id.
  const existing = await db.userTenant.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Membre introuvable" }, { status: 404 });

  const { role } = await req.json();
  const member = await db.userTenant.update({ where: { id: params.id }, data: { role } });
  return NextResponse.json(member);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth || auth.role !== "admin") return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const tenantId = getTenantId(req, auth);

  const existing = await db.userTenant.findFirst({ where: { id: params.id, tenant_id: tenantId } });
  if (!existing) return NextResponse.json({ error: "Membre introuvable" }, { status: 404 });

  await db.userTenant.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
