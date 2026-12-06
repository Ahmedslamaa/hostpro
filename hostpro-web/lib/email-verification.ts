import crypto from "crypto";
import { db } from "./db";
import { hashToken } from "./auth-server";
import { sendEmailVerificationEmail } from "./email";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 h

/**
 * Génère un token de vérification, l'enregistre (hashé) et envoie l'email.
 * Non-bloquant côté appelant : les erreurs sont capturées et loggées.
 *
 * Le modèle EmailVerification a une contrainte unique sur user_id → upsert :
 * une nouvelle demande remplace la précédente (invalide l'ancien lien).
 */
export async function issueEmailVerification(userId: string, email: string): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  await db.emailVerification.upsert({
    where: { user_id: userId },
    create: { user_id: userId, token_hash: tokenHash, expires_at: expiresAt },
    update: { token_hash: tokenHash, expires_at: expiresAt, verified_at: null },
  });

  await sendEmailVerificationEmail(email, rawToken);
}
