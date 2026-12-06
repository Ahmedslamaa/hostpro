export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { hashPassword, createTokenPair } from "@/lib/auth-server";
import { exchangeCodeForGoogleProfile, isGoogleOAuthConfigured } from "@/lib/google-oauth";
import { logSecurityEvent } from "@/lib/security-logger";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

function fail(req: NextRequest, reason: string) {
  const url = new URL("/login", req.nextUrl.origin);
  url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}

// GET /api/v1/auth/google/callback — échange le code contre un profil Google,
// trouve ou crée le compte, puis pose les cookies de session comme login/register.
export async function GET(req: NextRequest) {
  if (!isGoogleOAuthConfigured()) {
    return fail(req, "google_not_configured");
  }

  const ip = getIp(req);
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = req.cookies.get("google_oauth_state")?.value;
  const next = req.cookies.get("google_oauth_next")?.value ?? "/dashboard";

  if (!code || !state || !expectedState || state !== expectedState) {
    return fail(req, "google_invalid_state");
  }

  try {
    const redirectUri = `${req.nextUrl.origin}/api/v1/auth/google/callback`;
    const profile = await exchangeCodeForGoogleProfile(code, redirectUri);

    if (!profile.email || !profile.email_verified) {
      return fail(req, "google_email_unverified");
    }
    const email = profile.email.toLowerCase().trim();

    // ── Find-or-create : par google_id d'abord, puis par email (liaison de compte) ──
    let user = await db.user.findUnique({ where: { google_id: profile.sub } });

    if (!user) {
      const existingByEmail = await db.user.findUnique({ where: { email } });

      if (existingByEmail) {
        user = await db.user.update({
          where: { id: existingByEmail.id },
          data: {
            google_id: profile.sub,
            email_verified_at: existingByEmail.email_verified_at ?? new Date(),
            avatar_url: existingByEmail.avatar_url ?? profile.picture ?? null,
          },
        });
      } else {
        const slug =
          email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 32) +
          "-" + Date.now().toString(36);

        const result = await db.$transaction(async (tx) => {
          const tenant = await tx.tenant.create({
            data: { name: profile.name ?? email, slug, plan: "starter" },
          });
          const newUser = await tx.user.create({
            data: {
              email,
              // Compte créé via Google — mot de passe inutilisable, l'utilisateur ne se connecte que via OAuth.
              password_hash: await hashPassword(crypto.randomBytes(32).toString("hex")),
              google_id: profile.sub,
              full_name: profile.name ?? null,
              avatar_url: profile.picture ?? null,
              email_verified_at: new Date(),
              gdpr_consent_at: new Date(),
              gdpr_consent_ip: ip,
            },
          });
          await tx.userTenant.create({
            data: { user_id: newUser.id, tenant_id: tenant.id, role: "admin" },
          });
          return newUser;
        });
        user = result;

        await logSecurityEvent("register_success", {
          userId: user.id, ip, userAgent: req.headers.get("user-agent") ?? undefined,
          metadata: { via: "google_oauth" },
        });
      }
    }

    if (!user.is_active) {
      return fail(req, "account_disabled");
    }

    const userTenant = await db.userTenant.findFirst({ where: { user_id: user.id, is_active: true } });
    if (!userTenant) {
      return fail(req, "no_tenant_access");
    }

    await db.user.update({
      where: { id: user.id },
      data: { failed_login_attempts: 0, locked_until: null, last_login_at: new Date() },
    });

    const { accessToken, refreshToken } = await createTokenPair(
      user.id, userTenant.tenant_id, user.email, userTenant.role, req
    );

    await logSecurityEvent("login_success", {
      userId: user.id, tenantId: userTenant.tenant_id, ip,
      userAgent: req.headers.get("user-agent") ?? undefined,
      metadata: { via: "google_oauth" },
    });

    const res = NextResponse.redirect(new URL(next, req.nextUrl.origin));
    const isProd = process.env.NODE_ENV === "production";
    const cookieOpts = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/" };
    res.cookies.set("access_token", accessToken, { ...cookieOpts, maxAge: 60 * 15 });
    res.cookies.set("refresh_token", refreshToken, { ...cookieOpts, maxAge: 60 * 60 * 24 * 7 });
    res.cookies.set("tenant_id", userTenant.tenant_id, { ...cookieOpts, maxAge: 60 * 60 * 24 * 7 });
    res.cookies.delete("google_oauth_state");
    res.cookies.delete("google_oauth_next");
    return res;

  } catch (e) {
    console.error("[google-oauth-callback]", e instanceof Error ? e.message : e);
    return fail(req, "google_auth_failed");
  }
}
