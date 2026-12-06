export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthFromRequest } from "@/lib/auth-server";
import { checkRateLimit } from "@/lib/ip-rate-limit";
import { issueEmailVerification } from "@/lib/email-verification";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

/**
 * Renvoie l'email de vérification à l'utilisateur CONNECTÉ.
 * S'appuie sur le cookie de session (pas d'email en paramètre) → aucune
 * énumération possible. Rate-limité pour éviter le spam d'emails.
 */
export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const rl = await checkRateLimit(`auth:resend-verif:${auth.sub}`, 3, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Email déjà envoyé. Patientez quelques minutes avant de réessayer." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const user = await db.user.findUnique({
      where: { id: auth.sub },
      select: { email: true, email_verified_at: true },
    });
    if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

    // Déjà vérifié → rien à renvoyer (réponse idempotente)
    if (user.email_verified_at) {
      return NextResponse.json({ status: "already_verified" });
    }

    await issueEmailVerification(auth.sub, user.email);
    return NextResponse.json({ status: "sent" });
  } catch (e) {
    console.error("[resend-verification]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
