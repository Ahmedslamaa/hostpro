import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { NextRequest } from "next/server";
import { db } from "./db";

// SECURITY : jamais de clé par défaut hors développement local. Une clé de repli
// connue (ex. "dev-secret-CHANGE-ME") permettrait à n'importe qui de fabriquer une
// session valide. Sur Vercel (production ET prévisualisation, qui partagent la
// même base) ou en NODE_ENV=production, l'absence de clé bloque toute signature
// ou vérification de session. Résolution paresseuse : le build reste possible.
const IS_DEPLOYED = !!process.env.VERCEL || process.env.NODE_ENV === "production";
const DEV_ACCESS_SECRET = "dev-secret-local-only";
const DEV_REFRESH_SECRET = "dev-refresh-local-only";

function accessSecret(): string {
  const s = process.env.JWT_SECRET;
  if (s) return s;
  if (IS_DEPLOYED) throw new Error("[SECURITY] JWT_SECRET manquant");
  return s || DEV_ACCESS_SECRET;
}

function refreshSecret(): string {
  const s = process.env.JWT_REFRESH_SECRET;
  if (s) return s;
  if (IS_DEPLOYED) throw new Error("[SECURITY] JWT_REFRESH_SECRET manquant");
  return s || DEV_REFRESH_SECRET;
}

const JWT_ALGORITHM = "HS256" as const;

export interface JwtPayload {
  sub: string;       // user_id
  tenant_id: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

// ── Password ────────────────────────────────────────────────────────────────
export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

// ── Tokens ───────────────────────────────────────────────────────────────────
export function signAccessToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, accessSecret(), { expiresIn: "15m", algorithm: JWT_ALGORITHM });
}

export function signRefreshToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, refreshSecret(), { expiresIn: "7d", algorithm: JWT_ALGORITHM });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, accessSecret(), { algorithms: [JWT_ALGORITHM] }) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, refreshSecret(), { algorithms: [JWT_ALGORITHM] }) as JwtPayload;
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// ── Request auth ─────────────────────────────────────────────────────────────
export function getAuthFromRequest(req: NextRequest): JwtPayload | null {
  try {
    // 1. Cookie httpOnly (SSR)
    const cookieToken = req.cookies.get("access_token")?.value;
    if (cookieToken) return verifyAccessToken(cookieToken);

    // 2. x-auth-token injecté par le middleware
    const headerToken = req.headers.get("x-auth-token");
    if (headerToken) return verifyAccessToken(headerToken);

    // 3. Bearer Authorization
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      return verifyAccessToken(authHeader.slice(7));
    }

    return null;
  } catch {
    return null;
  }
}

// ── Tenant guard ─────────────────────────────────────────────────────────────
// SECURITY: le tenant_id provient TOUJOURS du JWT vérifié, jamais d'un header
// client. Accepter x-tenant-id permettrait à un utilisateur authentifié de lire
// les données d'un autre tenant (IDOR) en changeant simplement l'en-tête.
// Le paramètre `req` est conservé pour compatibilité de signature mais ignoré.
export function getTenantId(_req: NextRequest, auth: JwtPayload): string {
  return auth.tenant_id;
}

// ── Create token pair + store refresh ────────────────────────────────────────
export async function createTokenPair(
  userId: string,
  tenantId: string,
  email: string,
  role: string,
  req: NextRequest
) {
  const payload = { sub: userId, tenant_id: tenantId, email, role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Stocker le hash du refresh token en DB
  await db.refreshToken.create({
    data: {
      user_id: userId,
      token_hash: hashToken(refreshToken),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ip_address: req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? undefined,
      user_agent: req.headers.get("user-agent") ?? undefined,
    },
  });

  return { accessToken, refreshToken };
}
