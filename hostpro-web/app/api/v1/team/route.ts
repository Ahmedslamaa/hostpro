export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getTenantId, hashPassword } from "@/lib/auth-server";
import { requireAuth, requireWithinLimit, parseBody } from "@/lib/api-guard";
import { sendTeamInviteEmail } from "@/lib/email";
import crypto from "crypto";
import { z } from "zod";

const InviteMemberSchema = z.object({
  email: z.string().email("Email invalide"),
  role: z.enum(["admin", "manager", "viewer"]).default("viewer"),
  full_name: z.string().max(200).optional(),
});

export async function GET(req: NextRequest) {
  const guard = await requireAuth(req);
  if (guard instanceof NextResponse) return guard;
  const { auth } = guard;
  const tenantId = getTenantId(req, auth);

  const members = await db.userTenant.findMany({
    where: { tenant_id: tenantId },
    include: { user: { select: { id: true, email: true, full_name: true, avatar_url: true, last_login_at: true } } },
    orderBy: { joined_at: "asc" },
  });

  return NextResponse.json(
    members.map((m) => ({
      id: m.id,
      user_id: m.user_id,
      email: m.user.email,
      full_name: m.user.full_name,
      avatar_url: m.user.avatar_url,
      role: m.role,
      is_active: m.is_active,
      joined_at: m.joined_at,
      last_login_at: m.user.last_login_at,
    }))
  );
}

export async function POST(req: NextRequest) {
  const guard = await requireWithinLimit(
    req,
    "team_members_limit",
    (tenantId) => db.userTenant.count({ where: { tenant_id: tenantId, is_active: true } }),
    { minRole: "admin" }
  );
  if (guard instanceof NextResponse) return guard;
  const { auth } = guard;
  const tenantId = getTenantId(req, auth);

  const body = await parseBody(req, InviteMemberSchema);
  if (body instanceof NextResponse) return body;

  const { email, role, full_name } = body;

  // Trouver ou créer l'utilisateur
  let user = await db.user.findUnique({ where: { email } });
  let tempPassword: string | null = null;
  if (!user) {
    // crypto, pas Math.random() — un mot de passe (même temporaire, même pour un
    // nouveau compte) ne doit jamais dépendre d'un générateur non cryptographique.
    tempPassword = crypto.randomBytes(9).toString("base64url");
    user = await db.user.create({
      data: { email, password_hash: await hashPassword(tempPassword), full_name: full_name ?? null },
    });
  }

  const existing = await db.userTenant.findUnique({ where: { user_id_tenant_id: { user_id: user.id, tenant_id: tenantId } } });
  if (existing) return NextResponse.json({ error: "Cet utilisateur est déjà membre" }, { status: 409 });

  const member = await db.userTenant.create({
    data: { user_id: user.id, tenant_id: tenantId, role, invited_by: auth.sub },
    include: { user: { select: { email: true, full_name: true } } },
  });

  // Envoie les identifiants uniquement pour un compte nouvellement créé — un
  // utilisateur existant ajouté à ce tenant garde son mot de passe actuel.
  if (tempPassword) {
    const [inviter, tenant] = await Promise.all([
      db.user.findUnique({ where: { id: auth.sub }, select: { full_name: true } }),
      db.tenant.findUnique({ where: { id: tenantId }, select: { name: true } }),
    ]);
    await sendTeamInviteEmail(email, inviter?.full_name ?? "Un administrateur", tempPassword, tenant?.name ?? "Host Pro").catch((e) =>
      console.error("[team/invite] échec envoi email d'invitation", e instanceof Error ? e.message : e)
    );
  }

  return NextResponse.json(member, { status: 201 });
}
