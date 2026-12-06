import Link from "next/link";
import { Globe } from "lucide-react";
import type { ReactNode } from "react";

// Coque commune Connexion / Inscription — même langage visuel que la page d'accueil :
// fond crème chaud, titres Figtree 600, mot clé bordeaux souligné or, boutons pilule.

const INK = "#2A0E1B";
const PRIMARY = "#C51950";
const GOLD = "#F0CA6C";
const LINE = "#EFE3E6";

const CHANNELS = [
  { name: "Airbnb", src: "/airbnb.svg", h: 22 },
  { name: "Booking.com", src: "/booking.svg", h: 17 },
  { name: "Vrbo", src: "/vrbo.svg", h: 24 },
];

const AUTH_CSS = `
  .au-split { display: flex; width: 100%; min-height: 100vh; background: #fff; }
  .au-brand {
    width: 46%; position: sticky; top: 0; height: 100vh; align-self: flex-start; overflow: hidden;
    background:
      radial-gradient(520px 380px at 85% 8%, rgba(240,202,108,.28), transparent 70%),
      radial-gradient(480px 420px at 0% 100%, rgba(197,25,80,.08), transparent 70%),
      #FFF8F3;
    border-right: 1px solid ${LINE};
    padding: 40px 56px; display: flex; flex-direction: column;
  }
  .au-form { flex: 1; display: flex; flex-direction: column; padding: 32px 56px; overflow-y: auto; }
  .au-form-inner { width: 100%; max-width: 440px; margin: auto; display: flex; flex-direction: column; gap: 22px; padding: 24px 0; }
  .au-mobile-head { display: none; }
  .au-mark { color: ${PRIMARY}; position: relative; white-space: nowrap; z-index: 0; }
  .au-mark::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: .06em; height: .14em;
    background: ${GOLD}; border-radius: 4px; z-index: -1; opacity: .85; transform-origin: left;
    animation: auUnderline .9s cubic-bezier(.22,.61,.36,1) .4s both;
  }
  @keyframes auUnderline { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes auFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  .au-in { animation: auFadeUp .6s cubic-bezier(.22,.61,.36,1) both; }
  .au-in.d1 { animation-delay: .08s; } .au-in.d2 { animation-delay: .16s; } .au-in.d3 { animation-delay: .24s; }
  .au-chip {
    display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px;
    border-radius: 999px; background: #fff; border: 1px solid ${LINE};
    font-size: 14px; font-weight: 500; color: ${INK};
    transition: transform .26s ease, box-shadow .26s ease;
  }
  .au-chip:hover { transform: translateY(-2px); box-shadow: 0 10px 24px -14px rgba(92,10,34,.3); }
  .au-title { margin: 0; font-size: 34px; font-weight: 600; letter-spacing: -0.025em; line-height: 1.15; color: ${INK}; }
  .au-sub { margin: 0; font-size: 16px; color: #7A5E69; }
  .au-sub a { color: ${PRIMARY}; font-weight: 600; text-decoration: none; }
  .au-sub a:hover { text-decoration: underline; }
  .au-label { font-size: 14px; font-weight: 600; color: #43222F; }
  .au-field {
    display: flex; align-items: center; gap: 12px; background: #fff;
    border: 1px solid #E6D6DB; border-radius: 14px; padding: 0 16px; min-height: 52px;
    transition: border-color .2s ease, box-shadow .2s ease;
  }
  .au-field:hover { border-color: #D5BCC4; }
  .au-field:focus-within { border-color: ${PRIMARY}; box-shadow: 0 0 0 4px rgba(197,25,80,.1); }
  .au-field input {
    flex: 1; min-width: 0; border: none; outline: none; background: transparent;
    font-family: inherit; font-size: 16px; color: ${INK}; padding: 14px 0;
  }
  .au-field input::placeholder { color: #B8A1A9; }
  .au-divider { display: flex; align-items: center; gap: 16px; font-size: 13px; color: #A88C96; }
  .au-divider::before, .au-divider::after { content: ""; flex: 1; height: 1px; background: ${LINE}; }
  .au-google {
    display: flex; align-items: center; justify-content: center; gap: 12px;
    min-height: 52px; border-radius: 999px; border: 1px solid #E6D6DB; background: #fff;
    text-decoration: none; font-size: 16px; font-weight: 600; color: ${INK};
    transition: border-color .2s ease, background .2s ease, transform .2s ease;
  }
  .au-google:hover { border-color: ${INK}; background: #FFFBF8; transform: translateY(-1px); }
  .au-alert { border-radius: 14px; padding: 12px 16px; font-size: 14px; }
  .au-back { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 500; color: #7A5E69; text-decoration: none; }
  .au-back:hover { color: ${PRIMARY}; }
  @media (max-width: 960px) {
    .au-brand { padding: 36px 36px; }
    .au-form { padding: 28px 32px; }
  }
  @media (max-width: 860px) {
    .au-split { flex-direction: column; }
    .au-brand { display: none; }
    .au-form { padding: 20px 20px 32px; background: linear-gradient(180deg, #FFF8F3 0, #fff 220px); }
    .au-mobile-head { display: flex; align-items: center; justify-content: space-between; }
    .au-form-inner { margin: 8px auto 0; }
    .au-title { font-size: 28px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .au-in, .au-mark::after { animation: none; }
  }
`;

function Logo({ size = 36 }: { size?: number }) {
  return (
    <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
      <span className="hp-wordmark" style={{ fontSize: Math.round(size * 0.62) }}>Host <span className="hp-wordmark-pro">Pro</span></span>
    </Link>
  );
}

export function AuthShell({
  eyebrow,
  title,
  lead,
  aside,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="au-split" style={{ fontFamily: "var(--font-body)" }}>
      <style dangerouslySetInnerHTML={{ __html: AUTH_CSS }} />

      {/* ── Panneau de marque ── */}
      <aside className="au-brand">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo />
          <Link href="/" className="au-back">← Accueil</Link>
        </div>

        <div style={{ margin: "auto 0", display: "flex", flexDirection: "column", gap: 22, padding: "40px 0" }}>
          <span className="hp-eyebrow au-in">{eyebrow}</span>
          <h2 className="au-in d1" style={{
            margin: 0, fontSize: "clamp(38px, 4vw, 52px)", fontWeight: 600, lineHeight: 1.08,
            letterSpacing: "-0.03em", color: INK,
          }}>
            {title}
          </h2>
          <p className="au-in d2" style={{ margin: 0, fontSize: 18, color: "#6B4F5B", lineHeight: 1.55, maxWidth: 440 }}>
            {lead}
          </p>
          {aside && <div className="au-in d3">{aside}</div>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#A88C96", letterSpacing: ".04em" }}>Synchronisé avec</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {CHANNELS.map((c) => (
              <span key={c.name} className="au-chip" title={c.name}>
                <img src={c.src} alt={c.name} style={{ height: c.h, width: "auto", display: "block" }} />
              </span>
            ))}
            <span className="au-chip"><Globe size={18} color={PRIMARY} /> Site direct</span>
          </div>
          <span style={{ fontSize: 13, color: "#A88C96", marginTop: 14 }}>© 2026 Host Pro</span>
        </div>
      </aside>

      {/* ── Formulaire ── */}
      <section className="au-form">
        <div className="au-mobile-head">
          <Logo size={32} />
          <Link href="/" className="au-back">← Accueil</Link>
        </div>
        <div className="au-form-inner au-in">{children}</div>
      </section>
    </div>
  );
}

/** Pastille de liste à cocher (panneau de marque) */
export function AuthChecklist({ items }: { items: string[] }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
      {items.map((item) => (
        <li key={item} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 16, color: INK, fontWeight: 500 }}>
          <span style={{
            width: 26, height: 26, borderRadius: "50%", background: "#FBEEF2", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0012 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 010-4.2V7.06H2.18a11 11 0 000 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 002.18 7.06l3.66 2.84C6.71 6.68 9.14 4.75 12 4.75z" />
    </svg>
  );
}
