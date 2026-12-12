const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.EMAIL_FROM ?? "Host Pro <noreply@hostpro.fr>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

interface SendResult {
  ok: boolean;
  id?: string;
  error?: string;
  /** true = jamais réellement envoyé (RESEND_API_KEY absente) — ne pas
   *  confondre avec un envoi réel réussi, même si `ok` vaut true. */
  simulated?: boolean;
}

async function sendEmail(to: string, subject: string, html: string): Promise<SendResult> {
  if (!RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      // En production, l'absence de clé n'est jamais un cas normal : l'email
      // n'atteint jamais l'utilisateur (vérification de compte, reset mot de
      // passe...). On logge en ERROR pour que ce soit visible dans les logs
      // Vercel, pas juste un console.log silencieux.
      console.error(`[EMAIL NON ENVOYÉ — RESEND_API_KEY absente en production] To: ${to} | Subject: ${subject}`);
    } else {
      console.log(`[EMAIL - dev mode] To: ${to} | Subject: ${subject}`);
    }
    return { ok: true, simulated: true, id: "simulated-" + Date.now() };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error("[email] Resend error:", err);
      return { ok: false, error: "Email service error" };
    }

    const data = await res.json();
    return { ok: true, id: data.id };
  } catch (e) {
    console.error("[email] Network error:", e);
    return { ok: false, error: "Network error" };
  }
}

// ── Templates ────────────────────────────────────────────────────────────────

const baseStyle = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  max-width: 600px; margin: 0 auto; background: #fff;
`;
const btnStyle = `
  display: inline-block; background: #1d4ed8; color: #fff;
  padding: 12px 24px; border-radius: 8px; text-decoration: none;
  font-weight: 600; font-size: 15px;
`;

export function sendWelcomeEmail(to: string, name: string): Promise<SendResult> {
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1d4ed8;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">Bienvenue sur Host Pro</h1>
      </div>
      <div style="padding:32px;">
        <p>Bonjour ${name},</p>
        <p>Votre compte Host Pro est prêt. Gérez vos propriétés, réservations et conformité depuis un seul endroit.</p>
        <p style="text-align:center;margin:32px 0;">
          <a href="${APP_URL}/dashboard" style="${btnStyle}">Accéder au tableau de bord</a>
        </p>
        <p style="color:#6b7280;font-size:13px;">En cas de problème, contactez-nous à support@hostpro.fr</p>
      </div>
    </div>`;
  return sendEmail(to, "Bienvenue sur Host Pro ", html);
}

export function sendEmailVerificationEmail(
  to: string,
  token: string
): Promise<SendResult> {
  const link = `${APP_URL}/verify-email?token=${token}`;
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1A0E12;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">Confirmez votre adresse email</h1>
      </div>
      <div style="padding:32px;">
        <p>Bienvenue sur Host Pro ! Il ne reste qu'une étape.</p>
        <p>Cliquez sur le bouton ci-dessous pour vérifier votre adresse email. Ce lien est valable <strong>24 heures</strong>.</p>
        <p style="text-align:center;margin:32px 0;">
          <a href="${link}" style="${btnStyle}">Vérifier mon adresse email</a>
        </p>
        <p style="color:#6b7280;font-size:13px;">Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.</p>
        <p style="color:#6b7280;font-size:12px;word-break:break-all;">Lien : ${link}</p>
      </div>
    </div>`;
  return sendEmail(to, "Vérifiez votre adresse email — Host Pro", html);
}

export function sendPasswordResetEmail(
  to: string,
  token: string
): Promise<SendResult> {
  const link = `${APP_URL}/reset-password?token=${token}`;
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1d4ed8;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">Réinitialisation du mot de passe</h1>
      </div>
      <div style="padding:32px;">
        <p>Vous avez demandé à réinitialiser votre mot de passe Host Pro.</p>
        <p>Ce lien est valable <strong>15 minutes</strong>.</p>
        <p style="text-align:center;margin:32px 0;">
          <a href="${link}" style="${btnStyle}">Réinitialiser mon mot de passe</a>
        </p>
        <p style="color:#6b7280;font-size:13px;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email. Votre mot de passe ne sera pas modifié.</p>
        <p style="color:#6b7280;font-size:12px;word-break:break-all;">Lien : ${link}</p>
      </div>
    </div>`;
  return sendEmail(to, "Réinitialisation de votre mot de passe Host Pro", html);
}

export function sendTeamInviteEmail(
  to: string,
  inviterName: string,
  tempPassword: string,
  tenantName: string
): Promise<SendResult> {
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1d4ed8;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">Invitation Host Pro</h1>
      </div>
      <div style="padding:32px;">
        <p>${inviterName} vous invite à rejoindre l'espace <strong>${tenantName}</strong> sur Host Pro.</p>
        <p>Vos identifiants temporaires :</p>
        <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;">
          <p style="margin:4px 0;"><strong>Email :</strong> ${to}</p>
          <p style="margin:4px 0;"><strong>Mot de passe temporaire :</strong> <code>${tempPassword}</code></p>
        </div>
        <p style="text-align:center;margin:32px 0;">
          <a href="${APP_URL}/login" style="${btnStyle}">Accéder à Host Pro</a>
        </p>
        <p style="color:#dc2626;font-size:13px;">⚠️ Changez votre mot de passe dès votre première connexion.</p>
      </div>
    </div>`;
  return sendEmail(to, `Invitation à rejoindre ${tenantName} sur Host Pro`, html);
}

export function sendPasswordChangedEmail(to: string): Promise<SendResult> {
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1A0E12;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:22px;">Mot de passe modifié</h1>
      </div>
      <div style="padding:32px;">
        <p>Votre mot de passe Host Pro a été modifié avec succès.</p>
        <p style="color:#dc2626;"><strong>Si vous n'êtes pas à l'origine de ce changement, contactez immédiatement le support.</strong></p>
        <p style="text-align:center;margin:24px 0;">
          <a href="mailto:support@hostpro.fr" style="${btnStyle}">Contacter le support</a>
        </p>
        <p style="color:#6b7280;font-size:12px;">Heure : ${new Date().toLocaleString("fr-FR")} UTC</p>
      </div>
    </div>`;
  return sendEmail(to, "Votre mot de passe Host Pro a été modifié", html);
}

export function sendBookingConfirmationEmail(
  to: string,
  guestName: string,
  data: {
    reference: string;
    propertyName: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    totalAmount: number;
  }
): Promise<SendResult> {
  const html = `
    <div style="${baseStyle}">
      <div style="background:#1d4ed8;padding:32px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">Confirmation de réservation</h1>
        <p style="color:#bfdbfe;margin:8px 0 0;">Référence : ${data.reference}</p>
      </div>
      <div style="padding:32px;">
        <p>Bonjour ${guestName},</p>
        <p>Votre réservation est confirmée. Voici le récapitulatif :</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:10px 0;color:#6b7280;">Propriété</td>
            <td style="padding:10px 0;font-weight:600;">${data.propertyName}</td>
          </tr>
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:10px 0;color:#6b7280;">Arrivée</td>
            <td style="padding:10px 0;">${data.checkIn}</td>
          </tr>
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:10px 0;color:#6b7280;">Départ</td>
            <td style="padding:10px 0;">${data.checkOut}</td>
          </tr>
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:10px 0;color:#6b7280;">Nuits</td>
            <td style="padding:10px 0;">${data.nights}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;color:#6b7280;font-weight:600;">Total</td>
            <td style="padding:10px 0;font-weight:700;font-size:18px;">${data.totalAmount.toFixed(2)} €</td>
          </tr>
        </table>
        <p style="color:#6b7280;font-size:13px;">Pour toute question, contactez-nous à contact@hostpro.fr</p>
      </div>
    </div>`;
  return sendEmail(to, `Confirmation de réservation — ${data.reference}`, html);
}
