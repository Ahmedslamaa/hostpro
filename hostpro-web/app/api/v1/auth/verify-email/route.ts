export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/auth-server";
import { checkRateLimit } from "@/lib/ip-rate-limit";
import { z } from "zod";

const VerifySchema = z.object({ token: z.string().min(1) });

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  const ip = getIp(req);

  // Rate limit: 10 tentatives / heure par IP (anti-fuzzing de token)
  const rl = await checkRateLimit(`auth:verify:${ip}`, 10, 60 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = VerifySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Token requis" }, { status: 400 });
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await db.emailVerification.findUnique({ where: { token_hash: tokenHash } });

    // Déjà vérifié → réponse idempotente (le lien peut être cliqué 2×)
    if (record?.verified_at) {
      return NextResponse.json({ status: "already_verified" });
    }
    if (!record || record.expires_at < new Date()) {
      return NextResponse.json(
        { error: "Lien de vérification invalide ou expiré." },
        { status: 400 }
      );
    }

    // Transaction : marque le token utilisé + horodate la vérification du compte
    await db.$transaction([
      db.emailVerification.update({
        where: { id: record.id },
        data: { verified_at: new Date() },
      }),
      db.user.update({
        where: { id: record.user_id },
        data: { email_verified_at: new Date() },
      }),
      db.auditLog.create({
        data: {
          user_id: record.user_id,
          action: "email_verified",
          resource: "user",
          resource_id: record.user_id,
          ip_address: ip,
          user_agent: req.headers.get("user-agent") ?? undefined,
        },
      }),
    ]);

    return NextResponse.json({ status: "verified" });
  } catch (e) {
    console.error("[verify-email]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
