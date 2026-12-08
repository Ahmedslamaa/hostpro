import { createHmac, timingSafeEqual } from "crypto";

/**
 * Jeton secret des flux iCal exportés.
 * L'URL d'export est publique par nature (Airbnb, Booking… la lisent sans
 * authentification) : on la protège par un jeton HMAC dérivé de l'id du
 * logement et d'un secret serveur. Sans le jeton, impossible de deviner l'URL.
 * Rotation : changer ICAL_SECRET invalide toutes les URL d'export existantes.
 */
function secret(): string {
  const s = process.env.ICAL_SECRET || process.env.JWT_SECRET;
  if (!s) throw new Error("ICAL_SECRET / JWT_SECRET manquant");
  return s;
}

export function icalToken(propertyId: string): string {
  return createHmac("sha256", secret()).update(`ical-export:${propertyId}`).digest("hex").slice(0, 32);
}

export function verifyIcalToken(propertyId: string, token: string | null | undefined): boolean {
  if (!token || token.length !== 32) return false;
  const expected = Buffer.from(icalToken(propertyId));
  const given = Buffer.from(token);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
