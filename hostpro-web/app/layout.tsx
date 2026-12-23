import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// Police unique de la plateforme — Figtree (Google Font, licence OFL).
const font = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const APP_URL = SITE_URL;

// ── Viewport (separate export required in Next.js 14) ─────────────────────────
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5C0A22" },
    { media: "(prefers-color-scheme: dark)",  color: "#5C0A22" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

// ── Metadata ──────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: "Host Pro",
    template: "%s — Host Pro",
  },
  description: "Logiciel de gestion locative saisonnière pour hôtes et conciergeries : réservations, ménages, messages et tarifs au même endroit.",
  applicationName: "Host Pro",
  authors: [{ name: "Host Pro" }],
  keywords: ["logiciel gestion locative saisonnière", "logiciel conciergerie airbnb", "channel manager", "PMS location courte durée", "gestion airbnb Nice", "Côte d'Azur", "Monaco"],
  metadataBase: new URL(APP_URL),
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  manifest: "/manifest.json",

  // ── Icons ──────────────────────────────────────────────────────────────────
  icons: {
    // Onglet du navigateur sans logo (icône transparente). Les icônes d'écran
    // d'accueil (Apple, PWA) restent celles de la marque.
    icon: [{ url: "/favicon-blank.png?v=5", sizes: "32x32", type: "image/png" }],
    shortcut: "/favicon-blank.png?v=5",
    apple: [
      { url: "/icon-180.png?v=4",  sizes: "180x180",  type: "image/png" },
      { url: "/icon-167.png?v=4",  sizes: "167x167",  type: "image/png" },
      { url: "/icon-152.png?v=4",  sizes: "152x152",  type: "image/png" },
      { url: "/icon-144.png?v=4",  sizes: "144x144",  type: "image/png" },
      { url: "/icon-128.png?v=4",  sizes: "128x128",  type: "image/png" },
      { url: "/icon-96.png?v=4",   sizes: "96x96",    type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/icon-maskable-192.png?v=4", color: "#BC0046" },
    ],
  },

  // ── Apple Web App ──────────────────────────────────────────────────────────
  appleWebApp: {
    capable: true,
    title: "Host Pro",
    statusBarStyle: "black-translucent",
    startupImage: [
      { url: "/apple-splash-2048-2732.png", media: "(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/apple-splash-1668-2388.png", media: "(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/apple-splash-1536-2048.png", media: "(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/apple-splash-1242-2688.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/apple-splash-1125-2436.png", media: "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/apple-splash-828-1792.png",  media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/apple-splash-750-1334.png",  media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" },
    ],
  },

  // ── Open Graph ─────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: APP_URL,
    siteName: "Host Pro",
    title: "Host Pro — Logiciel de gestion locative saisonnière",
    description: "Réservations, ménages, messages et tarifs de vos locations saisonnières, depuis un seul écran.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Host Pro" }],
  },

  // ── Twitter ────────────────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    title: "Host Pro — Logiciel de gestion locative saisonnière",
    description: "Réservations, ménages, messages et tarifs de vos locations saisonnières, depuis un seul écran.",
    images: ["/og-image.png"],
  },

  // ── MS Tiles ───────────────────────────────────────────────────────────────
  other: {
    "mobile-web-app-capable":           "yes",
    "msapplication-TileColor":          "#5C0A22",
    "msapplication-TileImage":          "/icon-144.png",
    "msapplication-config":             "/browserconfig.xml",
    "msapplication-tap-highlight":      "no",
    "format-detection":                 "telephone=no",
    copyright:                          "© 2026 Host Pro (hostpro.fr). Textes, visuels, interface et marque protégés. Reproduction interdite.",
  },
};

// ── Root Layout ───────────────────────────────────────────────────────────────
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Preconnect to critical domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${font.className} antialiased`}
            style={{ WebkitTapHighlightColor: "transparent", ["--font-body" as string]: font.style.fontFamily, color: "var(--hp-text)", background: "var(--hp-bg-app)" }}>
        <ServiceWorkerRegister />
        {children}
        <PWAInstallPrompt />
        <CookieBanner />
      </body>
    </html>
  );
}
