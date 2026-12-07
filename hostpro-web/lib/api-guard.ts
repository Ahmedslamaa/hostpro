import { NextRequest, NextResponse } from "next/server";
import { getAuthFromRequest, JwtPayload } from "./auth-server";
import { db } from "./db";
import { z, ZodSchema } from "zod";
import { hasFeature, getLimit, effectivePlan, type PlanFeatures } from "./plans";

export type Role = "admin" | "manager" | "viewer";
const ROLE_RANK: Record<Role, number> = { admin: 3, manager: 2, viewer: 1 };

export interface GuardContext {
  auth: JwtPayload;
  tenantId: string;
  requestId: string;
}

interface GuardOptions {
  /** Minimum role required. Default: "viewer" */
  minRole?: Role;
  /** If true, checks that the tenant is active in DB (costs one query). Default: false */
  checkTenant?: boolean;
  /**
   * Route qui modifie des données : refuse les comptes de démonstration
   * (publics) et les comptes dont l'essai/abonnement est terminé (lecture seule).
   */
  write?: boolean;
}

/**
 * Comptes de démonstration publics : consultation seule.
 * Exception : demo.enterprise@hostpro.fr reste modifiable (démonstration complète,
 * ex. présentation jury). Ses données peuvent donc être modifiées par tout visiteur.
 */
const WRITABLE_DEMO = /^demo\.enterprise@hostpro\.fr$/i;
export function isDemoAccount(email: string | undefined | null): boolean {
  return !!email && /^demo(\.[a-z]+)?@hostpro\.fr$/i.test(email) && !WRITABLE_DEMO.test(email);
}

/** Plan applicable au tenant, lu en base (jamais depuis le JWT). */
export async function getTenantPlan(tenantId: string): Promise<string> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true, created_at: true },
  });
  return effectivePlan(tenant?.plan, tenant?.created_at);
}

/**
 * Centralised auth + tenant guard for API route handlers.
 *
 * Usage:
 *   const guard = await requireAuth(req, { minRole: "admin" });
 *   if (guard instanceof NextResponse) return guard;
 *   const { auth, tenantId } = guard;
 */
export async function requireAuth(
  req: NextRequest,
  opts: GuardOptions = {}
): Promise<GuardContext | NextResponse> {
  const { minRole = "viewer", checkTenant = false, write = false } = opts;

  const auth = getAuthFromRequest(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Role check
  const userRank = ROLE_RANK[auth.role as Role] ?? 0;
  const required = ROLE_RANK[minRole];
  if (userRank < required) {
    return NextResponse.json({ error: "Forbidden — insufficient role" }, { status: 403 });
  }

  // SECURITY: tenant_id MUST come from the verified JWT, never from a client header.
  // Accepting x-tenant-id from the client would allow IDOR attacks between tenants.
  const tenantId = auth.tenant_id;

  // Optional tenant activity check
  if (checkTenant) {
    const tenant = await db.tenant.findUnique({
      where: { id: tenantId },
      select: { is_active: true },
    });
    if (!tenant?.is_active) {
      return NextResponse.json({ error: "Tenant inactif ou introuvable" }, { status: 403 });
    }
  }

  if (write) {
    if (isDemoAccount(auth.email)) {
      return NextResponse.json(
        { error: "Compte de démonstration : consultation uniquement. Créez votre compte pour modifier vos données.", demo: true },
        { status: 403 }
      );
    }
    if ((await getTenantPlan(tenantId)) === "expired") {
      return NextResponse.json(
        { error: "Votre essai ou abonnement est terminé : vos données restent consultables. Choisissez une offre pour continuer.", upgrade_required: true, expired: true },
        { status: 403 }
      );
    }
  }

  const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID();

  return { auth, tenantId, requestId };
}

/**
 * Raccourci pour toute route qui crée, modifie ou supprime :
 * rôle Gestionnaire minimum (le rôle Lecteur reste en lecture seule),
 * pas de compte démo, pas d'essai/abonnement expiré.
 */
export function requireWrite(req: NextRequest, opts: GuardOptions = {}) {
  return requireAuth(req, { minRole: "manager", ...opts, write: true });
}

/**
 * Validates request body against a Zod schema.
 * Returns parsed data or a 400 NextResponse.
 */
export async function parseBody<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): Promise<T | NextResponse> {
  try {
    const raw = await req.json();
    const result = schema.safeParse(raw);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return NextResponse.json({ error: "Validation échouée", details: errors }, { status: 400 });
    }
    return result.data;
  } catch {
    return NextResponse.json({ error: "Corps de requête JSON invalide" }, { status: 400 });
  }
}

/** Shorthand: parse + guard in one shot. */
export async function guardAndParse<T>(
  req: NextRequest,
  schema: ZodSchema<T>,
  opts: GuardOptions = {}
): Promise<{ ctx: GuardContext; body: T } | NextResponse> {
  const guard = await requireAuth(req, opts);
  if (guard instanceof NextResponse) return guard;

  const body = await parseBody(req, schema);
  if (body instanceof NextResponse) return body;

  return { ctx: guard, body };
}

/**
 * Guard a route behind a plan feature flag (e.g. "ai_assistant", "accounting").
 * Reads the tenant's CURRENT plan from the DB — never trusts the JWT, since a
 * downgrade/cancellation must take effect immediately, not only at next login.
 *
 * Usage:
 *   const guard = await requireFeature(req, "ai_assistant");
 *   if (guard instanceof NextResponse) return guard;
 */
export async function requireFeature(
  req: NextRequest,
  feature: keyof PlanFeatures,
  opts: GuardOptions = {}
): Promise<(GuardContext & { plan: string }) | NextResponse> {
  const guard = await requireAuth(req, opts);
  if (guard instanceof NextResponse) return guard;

  const plan = await getTenantPlan(guard.tenantId);

  if (!hasFeature(plan, feature)) {
    return NextResponse.json(
      {
        error: "Cette fonctionnalité n'est pas disponible sur votre abonnement actuel.",
        upgrade_required: true,
        feature,
      },
      { status: 403 }
    );
  }

  return { ...guard, plan };
}

/**
 * Guard a creation route behind a plan's numeric limit (e.g. properties_limit).
 * `countCurrent` must count the tenant's existing rows for that resource.
 * A limit of -1 means unlimited (Enterprise).
 *
 * Usage:
 *   const guard = await requireWithinLimit(req, "properties_limit",
 *     (tenantId) => db.property.count({ where: { tenant_id: tenantId } }));
 *   if (guard instanceof NextResponse) return guard;
 */
export async function requireWithinLimit(
  req: NextRequest,
  limitKey: "properties_limit" | "team_members_limit" | "ical_feeds_limit",
  countCurrent: (tenantId: string) => Promise<number>,
  opts: GuardOptions = {}
): Promise<GuardContext | NextResponse> {
  const guard = await requireAuth(req, { minRole: "manager", ...opts, write: true });
  if (guard instanceof NextResponse) return guard;

  const plan = await getTenantPlan(guard.tenantId);
  const limit = getLimit(plan, limitKey);

  if (limit !== -1) {
    const count = await countCurrent(guard.tenantId);
    if (count >= limit) {
      return NextResponse.json(
        {
          error: `Limite de votre abonnement atteinte (${limit}). Passez à un plan supérieur pour continuer.`,
          upgrade_required: true,
          limit,
        },
        { status: 403 }
      );
    }
  }

  return guard;
}

// ── Common Zod helpers ───────────────────────────────────────────────────────

export const zEmail = z.string().email("Email invalide").toLowerCase().trim();
export const zPassword = z
  .string()
  .min(12, "Minimum 12 caractères")
  .max(128, "Maximum 128 caractères")
  .regex(/[A-Z]/, "Au moins une majuscule")
  .regex(/[a-z]/, "Au moins une minuscule")
  .regex(/[0-9]/, "Au moins un chiffre")
  .regex(/[^A-Za-z0-9]/, "Au moins un caractère spécial (!@#$%^&*…)");

export const zCuid = z.string().cuid("ID invalide");
export const zPositiveInt = z.number().int().positive();
export const zNonEmptyString = z.string().min(1, "Ne peut pas être vide").max(500);
