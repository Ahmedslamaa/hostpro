/**
 * Design System — HOST PRO
 * Tokens exacts extraits du design de référence (bordeaux profond + or).
 * Source de vérité visuelle : "Host Pro Frontend" (écrans Accueil/Dashboard/Connexion/Inscription).
 *
 * `colors` expose deux formes :
 *  - une forme sémantique nommée (burgundy/gold/surface/ink/border/status) pour les
 *    pages réhabillées qui importent directement ces tokens ;
 *  - une forme legacy (primary/secondary/neutral/status) consommée par
 *    tailwind.config.js et les composants UI historiques (Button, Card, Badge, Input) —
 *    les MÊMES classes Tailwind (bg-primary-500, text-neutral-800…) restent valides,
 *    seules les valeurs hex changent vers la nouvelle palette.
 */

export const colors = {
  // ── Forme sémantique (nouvelles pages) ──────────────────────────────────
  burgundy: {
    darkest: '#3A0713',   // footer, topbar dashboard preview
    darker: '#4E0A1E',    // sidebar app
    dark: '#5C0A22',      // fond de base radial / CTA
    mid: '#96123B',       // point médian dégradé radial
    bright: '#C51950',    // rose vif — liens, boutons pleins, accents
    lighter: '#E8265E',   // rose clair — barres de graphique
  },
  gold: {
    light: '#FAEDB6',
    main: '#F0CA6C',
    dark: '#BE8A2F',
    gradient: 'linear-gradient(180deg,#FAEDB6 0%,#F0CA6C 45%,#BE8A2F 100%)',
  },
  surface: {
    app: '#F5EAEC',
    card: '#FDF6F0',
    tint: '#FBEEF2',
    white: '#FFFFFF',
  },
  ink: {
    primary: '#2A0E1B',
    secondary: '#43222F',
    muted: '#8A6B76',
    faint: '#B79AA4',
  },
  border: {
    light: '#F2DDDF',
    medium: '#E7D3D7',
    subtle: '#EEDDE0',
  },
  overlay: 'rgba(58,7,19,0.45)',

  // ── Forme legacy (tailwind.config.js + composants UI) ───────────────────
  primary: {
    main: '#C51950',
    hover: '#96123B',
    light: '#FBEEF2',
    dark: '#5C0A22',
  },
  secondary: {
    main: '#F0CA6C',
    light: '#FAEDB6',
    dark: '#BE8A2F',
  },
  neutral: {
    white: '#FFFFFF',
    light: '#F5EAEC',
    lighter: '#FDF6F0',
    medium: '#F2DDDF',
    dark: '#8A6B76',
    darker: '#2A0E1B',
  },
  status: {
    success: '#1F8A5B',
    warning: '#E8A013',
    danger: '#E8265E',
    info: '#2F6FEB',
  },
} as const;

/** Dégradé radial de fond (hero, CTA, panneaux auth) */
export const gradients = {
  radialHero: 'radial-gradient(1400px 900px at 50% 20%, #C51950 0%, #96123B 58%, #5C0A22 100%)',
  radialAuth: 'radial-gradient(900px 900px at 30% 30%, #C51950 0%, #96123B 58%, #5C0A22 100%)',
  radialCta: 'radial-gradient(1200px 600px at 50% 0%, #C51950 0%, #96123B 55%, #5C0A22 100%)',
  gold: colors.gold.gradient,
  avatarGold: 'linear-gradient(135deg,#F0CA6C,#BE8A2F)',
  cardIcon: 'linear-gradient(135deg,#C51950,#96123B)',
  barPink: 'linear-gradient(180deg,#E8265E,#96123B)',
  barGold: 'linear-gradient(180deg,#F0CA6C,#BE8A2F)',
} as const;

/**
 * Typographie — Figtree, unique famille de la plateforme (refonte 2026).
 * Titres en 600 avec interlettrage serré ; boutons en pilule (radius 999px).
 */
export const typography = {
  fontFamily: "var(--font-body)",
  display: { size: '72px', weight: 600, lineHeight: 1.05 },
  h1: { size: '48px', weight: 600, lineHeight: 1.12 },
  h2: { size: '36px', weight: 600, lineHeight: 1.18 },
  h3: { size: '22px', weight: 600, lineHeight: 1.3 },
  h4: { size: '18px', weight: 700, lineHeight: 1.35 },
  body: { size: '16px', weight: 400, lineHeight: 1.5 },
  bodySmall: { size: '14px', weight: 400, lineHeight: 1.5 },
  label: { size: '15px', weight: 600, lineHeight: 1.4, letterSpacing: '1.5px', textTransform: 'uppercase' },
  labelSmall: { size: '13px', weight: 600, lineHeight: 1.3, letterSpacing: '0.5px', textTransform: 'uppercase' },
};

export const radius = {
  sm: '8px',
  md: '12px',
  lg: '14px',
  xl: '18px',
  xxl: '24px',
  full: '999px',
};

export const shadows = {
  sm: '0 1px 2px rgba(92,10,34,.05)',
  md: '0 4px 18px rgba(92,10,34,.06)',
  lg: '0 6px 24px rgba(92,10,34,.08)',
  xl: '0 26px 70px rgba(92,10,34,.20)',
  xxl: '0 40px 120px rgba(92,10,34,.30)',
  card: '0 6px 24px rgba(92,10,34,.06)',
  cardSmall: '0 4px 18px rgba(92,10,34,.06)',
  elevated: '0 26px 70px rgba(92,10,34,.35)',
  cta: '0 14px 40px rgba(0,0,0,.3)',
  ctaGold: '0 12px 34px rgba(240,202,108,.4)',
  panel: '0 40px 120px rgba(0,0,0,.5)',
};

export const spacing = {
  xs: '0.5rem',
  sm: '1rem',
  md: '1.5rem',
  lg: '2rem',
  xl: '3rem',
  xxl: '4rem',
};

export const breakpoints = {
  xs: '0px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  offcanvas: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
};

export const grid = {
  container: '1312px',
  gutter: '2rem',
  columns: 12,
};

export const blur = {
  sm: '4px',
  md: '10px',
  lg: '12px',
  xl: '20px',
};
