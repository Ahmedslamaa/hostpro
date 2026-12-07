export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest } from "@/lib/auth-server";
import { effectivePlan, trialEndsAt } from "@/lib/plans";
import { isDemoAccount } from "@/lib/api-guard";

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { id: auth.sub },
    select: {
      id: true, email: true, full_name: true, avatar_url: true,
      created_at: true, email_verified_at: true,
    },
  });
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  const tenant = await db.tenant.findUnique({ where: { id: auth.tenant_id } });

  return NextResponse.json({
    ...user,
    email_verified: user.email_verified_at != null,
    tenant_id: auth.tenant_id,
    role: auth.role,
    plan: effectivePlan(tenant?.plan, tenant?.created_at),
    trial_end: tenant?.plan === "trial" && tenant.created_at ? trialEndsAt(tenant.created_at).toISOString() : null,
    is_demo: isDemoAccount(user.email),
    stripe_status: tenant?.stripe_status ?? (tenant?.plan === "trial" ? "trialing" : null),
    current_period_end: tenant?.stripe_current_period_end ?? null,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  if (isDemoAccount(auth.email)) {
    return NextResponse.json({ error: "Compte de démonstration : consultation uniquement." }, { status: 403 });
  }

  const { full_name, avatar_url } = await req.json();
  const user = await db.user.update({
    where: { id: auth.sub },
    data: { full_name: full_name ?? undefined, avatar_url: avatar_url ?? undefined },
    select: { id: true, email: true, full_name: true, avatar_url: true },
  });
  return NextResponse.json(user);
}
