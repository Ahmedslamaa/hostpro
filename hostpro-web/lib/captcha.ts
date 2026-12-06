/**
 * Vérification CAPTCHA — Cloudflare Turnstile.
 *
 * Comportement volontaire :
 *  • Si TURNSTILE_SECRET_KEY n'est pas configuré → vérification DÉSACTIVÉE
 *    (fail-open). Permet de déployer le code avant d'ajouter les clés Vercel,
 *    sans casser login/register.
 *  • Si la clé EST configurée → vérification STRICTE (fail-closed) : un token
 *    absent, invalide ou rejeté par Cloudflare bloque la requête.
 *
 * Côté client, le widget n'est rendu que si NEXT_PUBLIC_TURNSTILE_SITE_KEY
 * existe — les deux réglages doivent donc être posés ensemble.
 */

const SECRET = process.env.TURNSTILE_SECRET_KEY;
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** true si le CAPTCHA est activé (clé secrète présente). */
export function captchaEnabled(): boolean {
  return !!SECRET;
}

export interface CaptchaResult {
  ok: boolean;
  error?: string;
}

/**
 * Valide un token Turnstile. Retourne { ok: true } si la vérification passe
 * (ou si le CAPTCHA est désactivé).
 */
export async function verifyCaptcha(
  token: string | null | undefined,
  ip?: string
): Promise<CaptchaResult> {
  // CAPTCHA non configuré → on laisse passer.
  if (!SECRET) return { ok: true };

  if (!token) return { ok: false, error: "Captcha requis" };

  try {
    const body = new URLSearchParams();
    body.set("secret", SECRET);
    body.set("response", token);
    if (ip && ip !== "unknown") body.set("remoteip", ip);

    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = (await res.json()) as { success?: boolean };

    return data.success
      ? { ok: true }
      : { ok: false, error: "Échec de la vérification anti-robot" };
  } catch (e) {
    // Erreur réseau vers Cloudflare : on échoue FERMÉ sur un endpoint protégé.
    console.error("[captcha] verify error:", e);
    return { ok: false, error: "Vérification anti-robot indisponible" };
  }
}
