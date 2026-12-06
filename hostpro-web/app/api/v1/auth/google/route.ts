export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getGoogleAuthUrl, isGoogleOAuthConfigured } from "@/lib/google-oauth";

// GET /api/v1/auth/google?next=/dashboard
// Redirige vers l'écran de consentement Google. Le paramètre "next" (chemin relatif
// uniquement) est propagé via le cookie d'état pour renvoyer l'utilisateur au bon
// endroit après le callback (ex: le plan choisi sur la page d'inscription).
export async function GET(req: NextRequest) {
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.json(
      { error: "Connexion Google non configurée. Contactez l'administrateur." },
      { status: 503 }
    );
  }

  const nextParam = req.nextUrl.searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  const redirectUri = `${req.nextUrl.origin}/api/v1/auth/google/callback`;
  const state = crypto.randomBytes(24).toString("hex");

  const res = NextResponse.redirect(getGoogleAuthUrl(redirectUri, state));
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set("google_oauth_state", state, {
    httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge: 60 * 10,
  });
  res.cookies.set("google_oauth_next", next, {
    httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge: 60 * 10,
  });
  return res;
}
