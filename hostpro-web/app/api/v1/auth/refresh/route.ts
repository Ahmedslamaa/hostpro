import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyRefreshToken, signAccessToken, signRefreshToken, hashToken } from "@/lib/auth-server";

export async function POST(req: NextRequest) {
  try {
    const cookieToken = req.cookies.get("refresh_token")?.value;
    const bodyToken = await req.json().then((b) => b?.refresh_token).catch(() => null);
    const token = cookieToken ?? bodyToken;

    if (!token) return NextResponse.json({ error: "Refresh token manquant" }, { status: 401 });

    const payload = verifyRefreshToken(token);
    const tokenHash = hashToken(token);

    const stored = await db.refreshToken.findUnique({ where: { token_hash: tokenHash } });
    if (!stored || stored.revoked_at || stored.expires_at < new Date()) {
      return NextResponse.json({ error: "Token invalide ou expiré" }, { status: 401 });
    }

    // Rotation — révoquer l'ancien, créer un nouveau
    await db.refreshToken.update({ where: { id: stored.id }, data: { revoked_at: new Date() } });


    // SECURITY : le rôle et l'appartenance au compte sont RELUS en base à chaque
    // renouvellement — sinon un membre retiré de l'équipe, désactivé ou rétrogradé
    // conservait ses anciens droits indéfiniment en renouvelant sa session.
    const membership = await db.userTenant.findUnique({
      where: { user_id_tenant_id: { user_id: payload.sub, tenant_id: payload.tenant_id } },
      select: { role: true, is_active: true, user: { select: { email: true, is_active: true } } },
    });
    if (!membership || !membership.is_active || !membership.user.is_active) {
      // Accès retiré : on révoque toutes les sessions de cet utilisateur.
      await db.refreshToken.updateMany({
        where: { user_id: payload.sub, revoked_at: null },
        data: { revoked_at: new Date() },
      });
      const denied = NextResponse.json({ error: "Accès révoqué" }, { status: 401 });
      denied.cookies.delete("access_token");
      denied.cookies.delete("refresh_token");
      return denied;
    }
    const fresh = { sub: payload.sub, tenant_id: payload.tenant_id, email: membership.user.email, role: membership.role };
    const newRefresh = signRefreshToken(fresh);
    const newAccess = signAccessToken(fresh);

    await db.refreshToken.create({
      data: {
        user_id: payload.sub,
        token_hash: hashToken(newRefresh),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const isProduction = process.env.NODE_ENV === "production";
    const cookieOpts = { httpOnly: true, secure: isProduction, sameSite: "lax" as const, path: "/" };

    // SECURITY: token renvoyé uniquement via cookie httpOnly, pas dans le JSON.
    const response = NextResponse.json({ ok: true });
    response.cookies.set("access_token", newAccess, { ...cookieOpts, maxAge: 60 * 15 });
    response.cookies.set("refresh_token", newRefresh, { ...cookieOpts, maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch {
    return NextResponse.json({ error: "Token invalide" }, { status: 401 });
  }
}
