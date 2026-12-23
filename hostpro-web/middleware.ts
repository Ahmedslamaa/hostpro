import { INDEXABLE_PATHS } from "@/lib/site";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { validateCsrf, setCsrfCookie } from "@/lib/csrf";

// ── Public paths — no auth required ──────────────────────────────────────────
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/demo",
  "/privacy",
  "/cgu",
  "/crowdfunding",
  "/logiciel-gestion-locative",
  "/logiciel-conciergerie-airbnb",
  "/guides",
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/refresh",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/verify-email",
  "/api/v1/auth/demo",
  "/api/v1/auth/google",
  "/api/v1/support/feedback",
  "/verify-email",
  "/api/health",
  "/api/webhooks/stripe",
  // Export iCal — récupéré sans authentification par les plateformes externes
  // (Airbnb/Booking/Abritel), exactement comme leurs propres URL d'export.
  // Volontairement minimal : seules les dates sont exposées (voir route.ts).
  "/api/v1/ical/export",
  "/sw.js",
];

// ── Auth-sensitive paths (for scanner-block only — actual RL done in DB) ─────
const AUTH_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
];

// ── Lightweight in-memory rate limit (first-line, per serverless isolate) ────
// NOTE: True persistent rate limiting happens in DB (lib/ip-rate-limit.ts).
// This acts as a fast early-exit guard within a single isolate's lifetime.
const authMap = new Map<string, { count: number; reset: number }>();

function memRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = authMap.get(key);
  if (!entry || now > entry.reset) {
    authMap.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

// Cleanup stale entries every 5 min
let lastCleanup = Date.now();
function maybeCleanup() {
  const now = Date.now();
  if (now - lastCleanup < 300_000) return;
  lastCleanup = now;
  authMap.forEach((val, key) => { if (now > val.reset) authMap.delete(key); });
}

// ── Known scanner / fuzzer user-agents ───────────────────────────────────────
const BLOCKED_UA = /sqlmap|nikto|nessus|masscan|ZmEu|dirbuster|acunetix|nuclei|wfuzz|burpsuite|havij|w3af|commix/i;

// ── Aspirateurs de sites et robots d'entraînement IA ─────────────────────────
// Outils qui copient un site entier (HTML, CSS, images) et robots qui collectent
// les contenus pour entraîner des modèles. Les assistants IA utilisés en direct
// par un visiteur (ChatGPT-User, OAI-SearchBot, PerplexityBot, Claude-User)
// restent autorisés pour ne pas disparaître des réponses des moteurs IA.
const COPIER_UA = /HTTrack|WebCopier|SiteSucker|Teleport ?Pro|WebZIP|Offline ?Explorer|WebReaper|WebStripper|Website ?Copier|Website ?Downloader|SiteSnagger|BlackWidow|Wget|scrapy|GPTBot|CCBot|ClaudeBot|anthropic-ai|Bytespider|Diffbot|ImagesiftBot|omgili|cohere-ai|meta-externalagent|Timpibot|img2dataset/i;

// ── Security headers (applied to ALL responses) ───────────────────────────────
const isProd = process.env.NODE_ENV === "production";

// Content-Security-Policy — barrière anti-XSS.
//  • connect-src 'self'  → même si un script est injecté, il ne peut PAS
//    exfiltrer de données vers un domaine tiers (fetch/XHR/WebSocket bloqués).
//  • base-uri / form-action 'self' → empêche le détournement d'URLs relatives
//    et l'envoi de formulaires vers un domaine attaquant.
//  • object-src 'none' + frame-ancestors 'none' → plugins & clickjacking bloqués.
//  • 'unsafe-inline' sur script-src est requis par l'hydratation inline de
//    Next.js 14 (App Router) ; le verrouillage de connect-src/base-uri/form-action
//    neutralise l'exfiltration, qui est le vrai objectif d'une XSS.
//  • next/font auto-héberge les polices → aucune source externe nécessaire.
// Exception contrôlée : Cloudflare Turnstile (CAPTCHA) charge un script et
// affiche son challenge dans une iframe depuis challenges.cloudflare.com.
const TURNSTILE = "https://challenges.cloudflare.com";

const CSP_DIRECTIVES = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${TURNSTILE}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  `frame-src 'self' ${TURNSTILE}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
];

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy":       CSP_DIRECTIVES.join("; "),
  "X-Frame-Options":               "DENY",
  "X-Content-Type-Options":        "nosniff",
  "Referrer-Policy":               "strict-origin-when-cross-origin",
  "Permissions-Policy":            "camera=(), microphone=(), geolocation=(self), payment=()",
  "Cross-Origin-Opener-Policy":    "same-origin",
  "Cross-Origin-Resource-Policy":  "same-origin",
  "X-Request-ID":                  "", // placeholder — set dynamically below
};

if (isProd) {
  SECURITY_HEADERS["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload";
  SECURITY_HEADERS["Cross-Origin-Embedder-Policy"] = "require-corp";
}

// ── Main middleware ───────────────────────────────────────────────────────────
function baseMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  maybeCleanup();

  // ── 1. Path traversal / null-byte attacks ────────────────────────────────
  if (
    pathname.includes("..") ||
    pathname.includes("%2e%2e") ||
    pathname.includes("%2F%2F") ||
    pathname.includes("%00") ||
    pathname.includes("\x00")
  ) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // ── 2. Block scanner user-agents ─────────────────────────────────────────
  const ua = request.headers.get("user-agent") ?? "";
  if (BLOCKED_UA.test(ua) || COPIER_UA.test(ua)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // ── 3. IP extraction ──────────────────────────────────────────────────────
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  // ── 4. In-memory gate for auth paths (per-isolate first line) ────────────
  if (AUTH_PATHS.some((p) => pathname === p)) {
    if (!memRateLimit(ip, 20, 5 * 60_000)) {
      return new NextResponse(
        JSON.stringify({ error: "Trop de tentatives. Réessayez dans quelques minutes." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After":  "300",
            "X-RateLimit-Limit": "20",
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }
  }

  // ── 5. CSRF validation for mutating API requests ─────────────────────────
  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/webhooks/")) {
    if (!validateCsrf(request)) {
      return new NextResponse(
        JSON.stringify({ error: "Invalid or missing CSRF token" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // ── 6. Static / Next.js internals — allow without auth ───────────────────
  // Images/polices du dossier /public (public par nature) : on les autorise par
  // extension pour qu'ils ne soient pas redirigés vers /login — ex : hostpro-logo.svg
  // (icône de notification) ou apple-touch-icon.png. On N'inclut PAS .json/.map
  // pour éviter d'exposer des source maps ou des données.
  const isStaticAsset =
    pathname.startsWith("/_next/") ||
    /\.(svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot|txt|xml|webmanifest)$/i.test(pathname);
  if (
    isStaticAsset ||
    pathname.startsWith("/apple-splash") ||
    pathname === "/sw.js" ||
    pathname === "/manifest.json"
  ) {
    return applySecurityHeaders(NextResponse.next(), ip);
  }

  // ── 7. Public paths ───────────────────────────────────────────────────────
  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p + "?")
  );
  if (isPublic) {
    const res = applySecurityHeaders(NextResponse.next(), ip);
    // Ensure CSRF cookie exists on page loads
    if (!pathname.startsWith("/api/") && !request.cookies.get("csrf_token")) {
      setCsrfCookie(res, isProd);
    }
    return res;
  }

  // ── 8. Auth check ─────────────────────────────────────────────────────────
  const cookieToken = request.cookies.get("access_token")?.value;

  if (pathname.startsWith("/api/")) {
    if (!cookieToken) {
      const authHeader = request.headers.get("authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      // Bearer present — let the route handler validate it
      return applySecurityHeaders(NextResponse.next(), ip);
    }

    // Forward cookie token as x-auth-token so route handlers can pick it up
    const headers = new Headers(request.headers);
    headers.set("x-auth-token", cookieToken);
    const res = NextResponse.next({ request: { headers } });
    return applySecurityHeaders(res, ip);
  }

  // ── 9. Page protection ────────────────────────────────────────────────────
  if (!cookieToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const res = applySecurityHeaders(NextResponse.next(), ip);
  // Ensure CSRF cookie exists on authenticated page loads
  if (!request.cookies.get("csrf_token")) {
    setCsrfCookie(res, isProd);
  }
  return res;
}

// ── Helper — inject security headers + request ID ────────────────────────────
function applySecurityHeaders(response: NextResponse, _ip: string): NextResponse {
  const reqId = crypto.randomUUID();
  response.headers.set("X-Request-ID", reqId);

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (key !== "X-Request-ID" && value) {
      response.headers.set(key, value);
    }
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};

// ── SEO : domaine canonique + indexation limitée aux pages marketing ──────────
export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase();
  // www.hostpro.fr → hostpro.fr (évite le contenu dupliqué)
  if (host === "www.hostpro.fr") {
    const url = request.nextUrl.clone();
    url.host = "hostpro.fr";
    url.port = "";
    url.protocol = "https:";
    return NextResponse.redirect(url, 308);
  }
  const res = baseMiddleware(request);
  const { pathname } = request.nextUrl;
  // Seules les pages marketing de hostpro.fr sont indexables ; app, auth,
  // démo, API et domaines secondaires (*.vercel.app, previews) : noindex.
  const isFile = /\.[a-z0-9]+$/i.test(pathname);
  if (!isFile && (host !== "hostpro.fr" || !INDEXABLE_PATHS.includes(pathname))) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}
