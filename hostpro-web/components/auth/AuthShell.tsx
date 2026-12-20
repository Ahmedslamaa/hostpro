import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

// Coque commune Connexion / Inscription.
// Gauche : panneau photo (terrasse vue mer) avec carte produit flottante — émotion + preuve concrète.
// Droite : formulaire centré, hiérarchie simple, champs larges, boutons pilule.

const INK = "#2A0E1B";
const PRIMARY = "#C51950";
const GOLD = "#F0CA6C";
const LINE = "#EFE3E6";

const CHANNELS = [
  { name: "Airbnb", src: "/airbnb.svg", h: 15 },
  { name: "Booking.com", src: "/booking.svg", h: 12 },
  { name: "Vrbo", src: "/vrbo.svg", h: 16 },
];

const AUTH_CSS = `
  .au-split { display: flex; width: 100%; min-height: 100vh; background: #fff; }

  /* ── Panneau photo ── */
  .au-brand {
    position: sticky; top: 16px; align-self: flex-start;
    width: calc(47% - 16px); height: calc(100vh - 32px); margin: 16px 0 16px 16px;
    border-radius: 28px; overflow: hidden; isolation: isolate;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 32px 40px 34px; color: #fff;
  }
  .au-brand-img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; transform: scale(1.06); animation: auZoom 18s ease-out forwards; }
  .au-brand::before {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background:
      linear-gradient(180deg, rgba(42,14,27,.45) 0%, rgba(42,14,27,.05) 30%, rgba(42,14,27,.25) 55%, rgba(42,14,27,.92) 100%);
  }
  @keyframes auZoom { to { transform: scale(1); } }
  .au-brand .hp-wordmark { color: #fff; }
  .au-glass {
    display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 16px; border-radius: 999px;
    background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.28);
    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
    color: #fff; font-size: 14px; font-weight: 500; text-decoration: none; transition: background .25s ease;
  }
  .au-glass:hover { background: rgba(255,255,255,.24); }
  .au-logo-chip { display: inline-flex; padding: 9px 16px; border-radius: 999px; background: rgba(255,255,255,.9); box-shadow: 0 6px 20px rgba(46,26,36,.14); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }

  .au-float { position: relative; align-self: flex-end; width: 310px; margin-top: 28px; }
  .au-card {
    background: rgba(255,255,255,.96); color: ${INK}; border-radius: 18px; padding: 14px 16px;
    box-shadow: 0 24px 48px -20px rgba(20,4,10,.55); display: flex; align-items: center; gap: 12px;
    animation: auCardIn .7s cubic-bezier(.22,.61,.36,1) .5s both, auFloat 6s ease-in-out 1.4s infinite;
  }
  .au-card-av { width: 38px; height: 38px; border-radius: 50%; background: #FBEEF2; color: ${PRIMARY}; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .au-card-k { white-space: nowrap; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${PRIMARY}; }
  .au-card-t { font-size: 14px; font-weight: 600; margin-top: 1px; }
  .au-card-s { font-size: 12px; color: #7A5E69; }
  .au-card-p { margin-left: auto; white-space: nowrap; font-weight: 700; font-size: 15px; background: #FFF4DA; color: #7A4F0E; padding: 6px 10px; border-radius: 10px; }
  .au-pill {
    position: absolute; left: -36px; bottom: -22px; display: inline-flex; align-items: center; gap: 8px;
    background: ${INK}; color: #fff; font-size: 12.5px; font-weight: 600; padding: 9px 14px; border-radius: 999px;
    box-shadow: 0 16px 30px -14px rgba(20,4,10,.6);
    animation: auCardIn .6s cubic-bezier(.22,.61,.36,1) 1.1s both;
  }
  .au-pill i { width: 8px; height: 8px; border-radius: 50%; background: #3DD68C; box-shadow: 0 0 0 4px rgba(61,214,140,.25); }
  @keyframes auCardIn { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
  @keyframes auFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

  .au-brand-copy { display: flex; flex-direction: column; gap: 16px; max-width: 470px; }
  .au-kicker { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: ${GOLD}; }
  .au-kicker::before { content: ""; width: 18px; height: 1.5px; background: ${GOLD}; }
  .au-brand-title { margin: 0; font-size: clamp(32px, 3.3vw, 46px); font-weight: 600; line-height: 1.08; letter-spacing: -0.03em; color: #fff; }
  .au-brand-title em { font-style: normal; color: ${GOLD}; white-space: nowrap; }
  .au-brand-lead { margin: 0; font-size: 16.5px; line-height: 1.55; color: rgba(255,255,255,.82); }
  .au-brand-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-top: 22px; margin-top: 6px; border-top: 1px solid rgba(255,255,255,.18); }
  .au-logos { display: flex; align-items: center; gap: 8px; }
  .au-logo { height: 32px; padding: 0 12px; border-radius: 999px; background: rgba(255,255,255,.95); display: inline-flex; align-items: center; }
  .au-foot-note { font-size: 12.5px; color: rgba(255,255,255,.65); }

  /* ── Formulaire ── */
  .au-form { flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 28px 48px 24px; }
  .au-form-top { display: flex; align-items: center; justify-content: flex-end; gap: 12px; min-height: 40px; }
  .au-form-top .au-mobile-logo { display: none; margin-right: auto; }
  .au-switch { font-size: 14px; color: #7A5E69; }
  .au-switch a { margin-left: 6px; display: inline-flex; align-items: center; height: 38px; padding: 0 16px; border-radius: 999px; border: 1px solid ${LINE}; color: ${INK}; font-weight: 600; text-decoration: none; transition: border-color .2s ease, background .2s ease; }
  .au-switch a:hover { border-color: ${INK}; background: #FFFBF8; }
  .au-form-inner { width: 100%; max-width: 410px; margin: auto; display: flex; flex-direction: column; gap: 20px; padding: 32px 0; }
  .au-form-bottom { display: flex; justify-content: center; gap: 18px; font-size: 12.5px; color: #A88C96; }
  .au-form-bottom a { color: inherit; text-decoration: none; }
  .au-form-bottom a:hover { color: ${PRIMARY}; }

  .au-title { margin: 0; font-size: 32px; font-weight: 600; letter-spacing: -0.025em; line-height: 1.15; color: ${INK}; }
  .au-sub { margin: 0; font-size: 15.5px; line-height: 1.5; color: #7A5E69; }
  .au-sub a { color: ${PRIMARY}; font-weight: 600; text-decoration: none; }
  .au-sub a:hover { text-decoration: underline; }
  .au-label { font-size: 13.5px; font-weight: 600; color: #43222F; }
  .au-field {
    display: flex; align-items: center; gap: 10px; background: #fff;
    border: 1px solid #E3D3D8; border-radius: 12px; padding: 0 14px; min-height: 50px;
    transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
  }
  .au-field:hover { border-color: #CDB3BC; }
  .au-field:focus-within { border-color: ${PRIMARY}; box-shadow: 0 0 0 4px rgba(197,25,80,.1); }
  .au-field input {
    flex: 1; min-width: 0; border: none; outline: none; background: transparent;
    font-family: inherit; font-size: 15.5px; color: ${INK}; padding: 13px 0;
  }
  .au-field input::placeholder { color: #B8A1A9; }
  .au-divider { display: flex; align-items: center; gap: 14px; font-size: 12.5px; color: #A88C96; }
  .au-divider::before, .au-divider::after { content: ""; flex: 1; height: 1px; background: ${LINE}; }
  .au-google {
    display: flex; align-items: center; justify-content: center; gap: 10px;
    min-height: 50px; border-radius: 999px; border: 1px solid #E3D3D8; background: #fff;
    text-decoration: none; font-size: 15px; font-weight: 600; color: ${INK};
    transition: border-color .2s ease, background .2s ease, box-shadow .2s ease;
  }
  .au-google:hover { border-color: #BFA2AC; background: #FFFBF8; box-shadow: 0 8px 20px -14px rgba(92,10,34,.35); }
  .au-alert { border-radius: 12px; padding: 12px 14px; font-size: 14px; }

  @keyframes auFadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  .au-in { animation: auFadeUp .55s cubic-bezier(.22,.61,.36,1) both; }
  .au-in.d1 { animation-delay: .08s; } .au-in.d2 { animation-delay: .16s; } .au-in.d3 { animation-delay: .24s; }

  @media (max-width: 1100px) {
    .au-brand { padding: 28px 30px 30px; }
    .au-float { display: none; }
    .au-form { padding: 24px 32px; }
  }
  @media (max-width: 860px) {
    .au-split { flex-direction: column; }
    .au-brand { display: none; }
    .au-form { padding: 18px 20px 24px; background: linear-gradient(180deg, #FFF8F3 0, #fff 240px); min-height: 100vh; }
    .au-form-top .au-mobile-logo { display: inline-flex; }
    .au-switch span { display: none; }
    .au-form-inner { margin: 12px auto auto; padding: 24px 0; }
    .au-title { font-size: 28px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .au-in, .au-card, .au-pill, .au-brand-img { animation: none !important; transform: none; }
  }
`;

function Logo({ size = 22 }: { size?: number }) {
  return (
    <Link href="/" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
      <BrandLogo height={size + 2} />
    </Link>
  );
}

export function AuthShell({
  eyebrow,
  title,
  lead,
  aside,
  switchText,
  switchLabel,
  switchHref,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  aside?: ReactNode;
  switchText: string;
  switchLabel: string;
  switchHref: string;
  children: ReactNode;
}) {
  return (
    <div className="au-split" style={{ fontFamily: "var(--font-body)" }}>
      <style dangerouslySetInnerHTML={{ __html: AUTH_CSS }} />

      {/* ── Panneau photo ── */}
      <aside className="au-brand">
        <img className="au-brand-img" src="/hero-terrasse.webp" alt="" aria-hidden="true" />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className="au-logo-chip"><Logo size={20} /></span>
          <Link href="/" className="au-glass">← Retour au site</Link>
        </div>

        <div className="au-float" aria-hidden="true">
          <div className="au-card">
            <span className="au-card-av">S&amp;M</span>
            <div style={{ minWidth: 0 }}>
              <div className="au-card-k">Nouvelle réservation</div>
              <div className="au-card-t">Villa Azur · 4 nuits</div>
              <div className="au-card-s">Arrivée vendredi</div>
            </div>
            <span className="au-card-p">1 240 €</span>
          </div>
          <span className="au-pill"><i /> Ménage planifié automatiquement</span>
        </div>

        <div>
          <div className="au-brand-copy">
            <span className="au-kicker au-in">{eyebrow}</span>
            <h2 className="au-brand-title au-in d1">{title}</h2>
            <p className="au-brand-lead au-in d2">{lead}</p>
            {aside && <div className="au-in d3">{aside}</div>}
          </div>
          <div className="au-brand-foot">
            <div className="au-logos">
              {CHANNELS.map((c) => (
                <span key={c.name} className="au-logo" title={c.name}>
                  <img src={c.src} alt={c.name} style={{ height: c.h, width: "auto", display: "block" }} />
                </span>
              ))}
            </div>
            <span className="au-foot-note">+ votre site de réservation directe</span>
          </div>
        </div>
      </aside>

      {/* ── Formulaire ── */}
      <section className="au-form">
        <div className="au-form-top">
          <span className="au-mobile-logo"><Logo size={20} /></span>
          <span className="au-switch"><span>{switchText}</span><Link href={switchHref}>{switchLabel}</Link></span>
        </div>
        <div className="au-form-inner au-in">{children}</div>
        <div className="au-form-bottom">
          <span>© 2026 Host Pro</span>
          <Link href="/privacy">Confidentialité</Link>
          <Link href="/cgu">CGU</Link>
          <a href="mailto:contact@hostpro.fr">Aide</a>
        </div>
      </section>
    </div>
  );
}

/** Liste à cocher (panneau photo, fond sombre) */
export function AuthChecklist({ items }: { items: string[] }) {
  return (
    <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 18px" }}>
      {items.map((item) => (
        <li key={item} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14.5, color: "#fff", fontWeight: 500 }}>
          <span style={{
            width: 20, height: 20, borderRadius: "50%", background: GOLD, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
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
