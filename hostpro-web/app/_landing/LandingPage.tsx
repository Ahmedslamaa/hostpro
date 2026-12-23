"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PLANS } from "@/lib/plans";
import { SupportBot } from "@/components/support/SupportBot";
import { scriptFont } from "@/lib/fonts";
import { CalendarDays, RefreshCw, TrendingUp, MessageCircle, Wrench, Users, Bot, BarChart3, Receipt, Sparkles, Feather, Clock, CreditCard, Unlock, ArrowRight, Layers } from "lucide-react";

/* ── Charte Host Pro — refonte 2026 (Figtree, boutons pilules, fonds clairs) ── */
const PRIMARY = "#C51950";
const PRIMARY_DARK = "#96123B";
const BURGUNDY = "#5C0A22";
const GOLD = "#F0CA6C";
const INK = "#2A0E1B";
const MUTED = "#7A4C5E";
const LINE = "#EFE3E6";

const STEPS = [
  { t: "Connectez vos annonces", d: "Importez vos biens Airbnb, Booking ou Vrbo : photos, prix et calendriers arrivent tout seuls.", tag: "≈ 10 minutes" },
  { t: "Automatisez le quotidien", d: "Activez vos règles une fois : messages, ménages et prix se gèrent ensuite sans vous.", tag: "En quelques clics" },
  { t: "Pilotez d'un coup d'œil", d: "Revenus, occupation et avis réunis dans un tableau de bord clair, mis à jour en temps réel.", tag: "En temps réel" },
];

// Canaux réellement pris en charge (Airbnb, Booking.com, Vrbo/Abritel via iCal, site direct)
const CHANNELS = [
  { name: "Airbnb", src: "/airbnb.svg", h: 26 },
  { name: "Booking.com", src: "/booking.svg", h: 20 },
  { name: "Vrbo", src: "/vrbo.svg", h: 28 },
];

// Fonctionnalités affichées par plan (issues de la vraie grille de features — lib/plans.ts)
// L'assistant IA (chat) dépend d'une clé API serveur : tant qu'elle n'est pas
// activée en production, on l'annonce honnêtement comme « bientôt ».
const AI_ASSISTANT_LIVE = process.env.NEXT_PUBLIC_AI_ASSISTANT_LIVE === "1";

const PLAN_FEATURE_LISTS: Record<string, string[]> = {
  starter: ["Jusqu'à 5 logements · 3 membres", "Calendrier unifié", "2 calendriers synchronisés par logement", "Messagerie voyageurs", "Automatisations", "Support par e-mail"],
  pro: ["Tout Starter, plus :", "Jusqu'à 20 logements · 10 membres", "5 calendriers synchronisés par logement", "Tarification dynamique IA", "Analytics avancées", AI_ASSISTANT_LIVE ? "Assistant IA" : "Assistant IA (bientôt)", "Comptabilité intégrée"],
  enterprise: ["Tout Pro, plus :", "Logements et équipe illimités", "Calendriers synchronisés illimités", "Support prioritaire"],
};

const wrap: React.CSSProperties = { maxWidth: 1200, margin: "0 auto" };

function Check({ color = PRIMARY }: { color?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/* Aperçu produit dessiné en CSS (aucune image externe) */
/* Visuel d'accueil : une vraie terrasse vue mer + des moments vécus par l'hôte
   (réservation, message voyageur, arrivée). Scène illustrative, pas de données réelles. */
const HERO_CSS = `
  .hs { position: relative; width: 100%; max-width: 580px; margin: 0 auto; padding: 28px 0 36px; }
  .hs-photo { position: relative; border-radius: 28px; overflow: hidden; aspect-ratio: 4 / 4.4;
    box-shadow: 0 50px 90px -45px rgba(92,10,34,.45); }
  .hs-slide { position: absolute; inset: 0; opacity: 0; transition: opacity .9s ease; }
  .hs-slide.is-on { opacity: 1; }
  .hs-photo img { width: 100%; height: 100%; object-fit: cover; display: block; transform: scale(1.06); }
  .hs-slide.is-on img { animation: hsZoom 7s ease-out both; }
  .hs-dots { position: absolute; top: 16px; left: 16px; z-index: 4; display: flex; gap: 6px; }
  .hs-dots button { width: 8px; height: 8px; padding: 0; border: 0; border-radius: 999px; cursor: pointer;
    background: rgba(255,255,255,.55); transition: width .35s ease, background .35s ease; }
  .hs-dots button.is-on { width: 26px; background: #fff; }
  .hs-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
    background: radial-gradient(120% 80% at 100% 0%, rgba(255,196,120,.38), transparent 60%); mix-blend-mode: soft-light; }
  .hs-photo::after { content: ""; position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(42,14,27,0) 50%, rgba(42,14,27,.62) 100%); }
  @keyframes hsZoom { from { transform: scale(1.14); } to { transform: scale(1.04); } }
  .hs-place { position: absolute; left: 18px; bottom: 18px; z-index: 2; color: #fff; text-shadow: 0 1px 3px rgba(42,14,27,.55), 0 0 18px rgba(42,14,27,.35); }
  .hs-photo::after { z-index: 1; }
  .hs-place b { display: block; font-size: 19px; font-weight: 600; letter-spacing: -0.01em; }
  .hs-place span { font-size: 13px; opacity: .9; }
  .hs-card { position: absolute; z-index: 3; background: rgba(255,255,255,.96); border: 1px solid rgba(239,227,230,.9);
    border-radius: 18px; box-shadow: 0 24px 48px -24px rgba(42,14,27,.45); padding: 12px 14px;
    display: flex; align-items: center; gap: 12px; color: #2A0E1B;
    opacity: 0; animation: hsIn .7s cubic-bezier(.22,.61,.36,1) forwards, hsBob 6s ease-in-out infinite; }
  .hs-book { top: 0; right: -18px; animation-delay: .5s, 1.2s; }
  .hs-msg { left: -26px; top: 46%; max-width: 250px; align-items: flex-start; animation-delay: 1.1s, 1.8s; animation-duration: .7s, 7s; }
  .hs-arrive { right: -10px; bottom: 6px; padding: 10px 14px; animation-delay: 1.7s, 2.4s; animation-duration: .7s, 6.5s; }
  @keyframes hsIn { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }
  @keyframes hsBob { 0%,100% { translate: 0 0; } 50% { translate: 0 -6px; } }
  .hs-avatar { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; }
  .hs-k { font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: #96123B; }
  .hs-t { font-size: 14px; font-weight: 600; }
  .hs-s { font-size: 12px; color: #7A4C5E; }
  .hs-live { min-width: 260px; }
  .hs-live-dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: #2DB36F; display: inline-block; margin-right: 6px; }
  .hs-live-dot::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; background: rgba(45,179,111,.35); animation: hsPulse 1.8s ease-out infinite; }
  @keyframes hsPulse { from { transform: scale(.5); opacity: 1; } to { transform: scale(1.6); opacity: 0; } }
  .hs-live-item { animation: hsSwap .5s cubic-bezier(.22,.61,.36,1) both; }
  @keyframes hsSwap { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  .hs-note { position: absolute; right: 4px; bottom: -4px; font-size: 11px; color: #B79AA4; }
  @media (max-width: 960px) { .hs-book { right: 0; } .hs-msg { left: 0; } .hs-arrive { right: 8px; } }
  @media (max-width: 640px) {
    .hs { padding: 18px 0 30px; }
    .hs-photo { aspect-ratio: 4 / 3.6; border-radius: 22px; }
    .hs-card { padding: 9px 11px; gap: 9px; border-radius: 14px; }
    .hs-avatar { width: 32px; height: 32px; font-size: 11px; }
    .hs-t { font-size: 13px; } .hs-s { font-size: 11px; }
    .hs-msg { max-width: 230px; top: auto; bottom: 18px; left: 12px; }
    .hs-arrive, .hs-place { display: none; }
    .hs-book { right: 8px; }
    .hs-note { bottom: 2px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .hs-photo img, .hs-slide.is-on img, .hs-card { animation: none; opacity: 1; transform: none; }
    .hs-slide { transition: none; }
  }
`;

const LIVE_EVENTS = [
  { icon: "check", bg: "#E8F6EE", fg: "#1E7A4C", t: "Arrivée confirmée · 15:00", s: "Ménage terminé, clés prêtes" },
  { icon: "spark", bg: "#FFF3D6", fg: "#9A6B1E", t: "Prix ajusté · +12 %", s: "Week-end très demandé à Nice" },
  { icon: "msg", bg: "#FBEEF2", fg: "#96123B", t: "Réponse envoyée en 2 min", s: "Code Wi-Fi et parking partagés" },
  { icon: "broom", bg: "#EEF2FF", fg: "#3B4FB8", t: "Ménage planifié · 11:00", s: "Inès, équipe ménage" },
];

function LiveIcon({ name }: { name: string }) {
  const p = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "check") return <svg {...p}><path d="M20 6L9 17l-5-5" /></svg>;
  if (name === "spark") return <svg {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M14 7h7v7" /></svg>;
  if (name === "msg") return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
  return <svg {...p}><path d="M3 21h18" /><path d="M7 21V10l5-6 5 6v11" /></svg>;
}

function LiveTicker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % LIVE_EVENTS.length), 3200);
    return () => window.clearInterval(id);
  }, []);
  const e = LIVE_EVENTS[i];
  return (
    <div className="hs-card hs-arrive hs-live" aria-live="off">
      <div key={i} className="hs-live-item" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span className="hs-avatar" style={{ width: 32, height: 32, background: e.bg, color: e.fg }}><LiveIcon name={e.icon} /></span>
        <div>
          <div className="hs-k" style={{ color: "#1E7A4C", display: "flex", alignItems: "center" }}><span className="hs-live-dot" />En direct</div>
          <div className="hs-t" style={{ fontSize: 13 }}>{e.t}</div>
          <div className="hs-s">{e.s}</div>
        </div>
      </div>
    </div>
  );
}

/* Diaporama du héro : un titre + une photo à la fois, changement toutes les 5 s */
const HERO_SLIDES = [
  { lead: "Enfin, vous pouvez ", mark: "plonger à l'aise", img: "/hero-plongeon.webp",
    alt: "Plongeon dans une piscine à débordement face à la mer Méditerranée", place: "Villa Azur", detail: "Piscine vue mer · 6 voyageurs" },
  { lead: "Aussi, vous pouvez ", mark: "bronzer tranquille", img: "/hero-bronzage.webp",
    alt: "Une femme au chapeau de paille bronze sur une plage de galets face à la mer", place: "Villa Riviera", detail: "Plage à 2 min · 4 voyageurs" },
];
const HERO_DELAY = 5000;

function HeroScene({ slide, onSelect }: { slide: number; onSelect: (i: number) => void }) {
  return (
    <div className="hs">
      <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />
      <div className="hs-photo">
        {HERO_SLIDES.map((sl, i) => (
          <div key={sl.img} className={`hs-slide${i === slide ? " is-on" : ""}`} aria-hidden={i !== slide}>
            <img src={sl.img} alt={sl.alt} width={1400} height={1540} fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} />
            <div className="hs-place">
              <b>{sl.place}</b>
              <span>{sl.detail}</span>
            </div>
          </div>
        ))}
        <div className="hs-dots" role="tablist" aria-label="Choisir l'image">
          {HERO_SLIDES.map((sl, i) => (
            <button key={sl.img} type="button" role="tab" aria-selected={i === slide} aria-label={`Image ${i + 1}`}
              className={i === slide ? "is-on" : ""} onClick={() => onSelect(i)} />
          ))}
        </div>
      </div>

      {/* Nouvelle réservation */}
      <div className="hs-card hs-book">
        <span className="hs-avatar" style={{ background: "#FBEEF2", color: PRIMARY_DARK }}>S&amp;M</span>
        <div>
          <div className="hs-k">Nouvelle réservation</div>
          <div className="hs-t">Sophie &amp; Marc · 4 nuits</div>
          <div className="hs-s">Arrivée vendredi</div>
        </div>
        <span style={{ marginLeft: 6, fontSize: 15, fontWeight: 700, color: INK, background: "#FFF3D6", padding: "6px 10px", borderRadius: 999 }}>1 240 €</span>
      </div>

      {/* Message du voyageur */}
      <div className="hs-card hs-msg">
        <span className="hs-avatar" style={{ background: INK, color: GOLD }}>L</span>
        <div>
          <div className="hs-t" style={{ fontWeight: 500, lineHeight: 1.35 }}>« Merci pour l&apos;accueil, la vue est encore plus belle qu&apos;en photo ! »</div>
          <div className="hs-s" style={{ marginTop: 4 }}>
            <span style={{ color: "#E0A82E", letterSpacing: 1 }}>★★★★★</span> · Léa, il y a 2 min
          </div>
        </div>
      </div>

      {/* Fil d'activité « en direct » */}
      <LiveTicker />

    </div>
  );
}

/* ── Grandes cartes illustrées (section fonctionnalités) ── */
const dl = (s: number) => ({ animationDelay: `${s}s` });

function Tick({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function BigCard({ icon: Icon, title, desc, delay, children, soon }: { icon: typeof CalendarDays; title: string; desc: string; delay: number; children: ReactNode; soon?: boolean }) {
  return (
    <article className="lp-big" style={dl(delay)}>
      <div className="lp-big-visual" aria-hidden="true">{children}</div>
      <div className="lp-big-head">
        <span className="lp-big-icon"><Icon size={17} strokeWidth={2} /></span>
        <h4 className="lp-big-title">{title}</h4>
        {soon && <span className="lp-soon-badge">Bientôt</span>}
      </div>
      <p className="lp-big-desc">{desc}</p>
    </article>
  );
}

const FLOW_MS = 5000;

function FlowSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState(-1);
  const [runs, setRuns] = useState([0, 0, 0]);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { t = setTimeout(() => setStarted(true), 3400); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); if (t) clearTimeout(t); };
  }, []);

  const go = (i: number) => {
    setActive(i);
    setRuns((r) => r.map((v, k) => (k === i ? v + 1 : v)));
    setTick((x) => x + 1);
  };

  useEffect(() => {
    if (!started || paused) return;
    const id = setTimeout(() => go((active + 1) % 3), active < 0 ? 0 : FLOW_MS);
    return () => clearTimeout(id);
  }, [started, paused, active, tick]);

  return (
    <div ref={ref} className="lp-flow hp-reveal">
      <span className="lp-flow-line" aria-hidden="true" />
      {STEPS.map((st, i) => {
        const run = runs[i];
        // 1er passage : enchaîné après la ligne ; relances : immédiates
        const b = run > 0 ? 0.15 : i * 0.75;
        const isActive = active === i;
        return (
          <div key={st.t} className={`lp-flow-step${isActive ? " is-active" : ""}`}
            onMouseEnter={() => { setPaused(true); if (!isActive && started) go(i); }}
            onMouseLeave={() => { setPaused(false); setTick((x) => x + 1); }}>
            <span className="lp-flow-num" style={dl(0.15 + i * 0.75)}>{i + 1}</span>
            <article className="lp-flow-card" style={dl(0.1 + i * 0.15)}>
              <div className="lp-flow-visual" aria-hidden="true">
                <div className="fv-win">
                  <div className="fv-win-bar"><i /><i /><i /><span>{["Connexions", "Automatisations", "Tableau de bord"][i]}</span></div>
                  <div className="fv-win-body" key={run}>
                    {i === 0 && (
                      <div className="fv-import">
                        <div className="fv-chans">
                          {[{ n: "Airbnb", src: "/airbnb.svg", h: 14 }, { n: "Booking.com", src: "/booking.svg", h: 10 }, { n: "Vrbo", src: "/vrbo.svg", h: 15 }].map((c, k) => (
                            <span key={c.n} className="fv-chan bv-pop" style={dl(b + 0.4 + k * 0.2)}>
                              <img src={c.src} alt="" style={{ height: c.h, width: "auto", display: "block" }} />
                              <span className="bv-ok" style={dl(b + 1.0 + k * 0.25)}><Tick size={9} /></span>
                            </span>
                          ))}
                        </div>
                        <div className="fv-import-box bv-pop" style={dl(b + 0.6)}>
                          <div className="fv-import-head"><span>Import des annonces</span><b>3 / 3</b></div>
                          <div className="bv-prog"><i style={dl(b + 0.7)} /></div>
                          <span className="fv-import-note">Photos, prix et calendriers à jour</span>
                        </div>
                      </div>
                    )}
                    {i === 1 && (
                      <div className="fv-rules">
                        {["Message de bienvenue", "Ménage après chaque départ", "Prix ajustés chaque nuit"].map((r, k) => (
                          <div key={r} className="fv-rule bv-pop" style={dl(b + 0.15 + k * 0.15)}>
                            <span>{r}</span>
                            <span className="fv-tog" style={{ ["--d" as string]: `${b + 0.85 + k * 0.35}s` } as React.CSSProperties} />
                          </div>
                        ))}
                      </div>
                    )}
                    {i === 2 && (
                      <div className="fv-dash">
                        <div className="fv-ring bv-pop" style={dl(b + 0.1)}>
                          <svg viewBox="0 0 64 64" width="74" height="74">
                            <circle cx="32" cy="32" r="26" fill="none" stroke="#F3E6EA" strokeWidth="7" />
                            <circle className="fv-ring-arc" style={dl(b + 0.4)} cx="32" cy="32" r="26" fill="none" stroke="url(#fvRing)" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 32 32)" />
                            <defs><linearGradient id="fvRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={PRIMARY} /><stop offset="1" stopColor={GOLD} /></linearGradient></defs>
                          </svg>
                          <span className="fv-ring-val"><b>87 %</b>occupation</span>
                        </div>
                        <div className="fv-kpis">
                          <div className="fv-kpi bv-pop" style={dl(b + 0.3)}><span>Revenus du mois</span><b>12 480 €</b><em>+14 %</em></div>
                          <div className="fv-kpi bv-pop" style={dl(b + 0.5)}><span>Note moyenne</span><b>4,9 <i>★</i></b><em>128 avis</em></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="lp-flow-meta">
                <span className="lp-flow-kicker">Étape 0{i + 1}</span>
                <span className="lp-flow-tag">{st.tag}</span>
              </div>
              <h3 className="lp-big-title">{st.t}</h3>
              <p className="lp-big-desc">{st.d}</p>
              <span className="lp-flow-timer" aria-hidden="true">
                {isActive && <i key={tick} style={{ animationDuration: `${FLOW_MS}ms`, animationPlayState: paused ? "paused" : "running" }} />}
              </span>
            </article>
          </div>
        );
      })}
    </div>
  );
}

export default function LandingPage() {
  const [slide, setSlide] = useState(0);
  // Change de diapositive toutes les 5 s (la minuterie repart après un clic sur un point)
  useEffect(() => {
    const t = window.setTimeout(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), HERO_DELAY);
    return () => window.clearTimeout(t);
  }, [slide]);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  // En-tête : fond blanc après défilement, se masque en descendant, réapparaît en remontant
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setHidden(y > 240 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Apparition douce des blocs au défilement
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".hp-reveal, .hp-reveal-scale"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("hp-vis"); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div style={{ width: "100%", background: "#fff", fontFamily: "var(--font-body)", color: INK }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .lp-nav-link { font-size: 15px; font-weight: 500; color: ${INK}; text-decoration: none; padding: 8px 4px; transition: color .26s ease; }
        .lp-nav-link:hover { color: ${PRIMARY}; }
        .lp-crowd { color: #fff !important; border: 0; text-decoration: none; font-weight: 700; letter-spacing: .01em;
          background: linear-gradient(120deg, #E9C46A 0%, #D4A23C 40%, #B8862B 70%, #D9AE4E 100%); background-size: 200% 100%;
          text-shadow: 0 1px 2px rgba(92,10,34,.35); box-shadow: 0 6px 18px -8px rgba(184,134,43,.75), inset 0 1px 0 rgba(255,255,255,.35);
          transition: background-position .6s ease, transform .2s ease, box-shadow .2s ease; }
        .lp-gold-tag { color: #fff; font-weight: 700; font-size: 12.5px; letter-spacing: .07em; padding: 9px 18px; border-radius: 999px; white-space: nowrap; max-width: 100%; width: fit-content;
          text-shadow: 0 1px 2px rgba(92,10,34,.35);
          background: linear-gradient(120deg, #E9C46A 0%, #D4A23C 40%, #B8862B 70%, #D9AE4E 100%);
          box-shadow: 0 10px 24px -12px rgba(184,134,43,.85), inset 0 1px 0 rgba(255,255,255,.35); }
        @media (max-width: 640px) { .lp-gold-tag { font-size: 10px; letter-spacing: .02em; padding: 7px 12px; gap: 6px; } }
        .lp-hero-tag { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 10px; width: fit-content; max-width: 100%; padding: 6px 6px 6px 16px; border-radius: 999px; background: rgba(255,255,255,.85); border: 1px solid rgba(212,162,60,.45); box-shadow: 0 10px 28px -16px rgba(92,10,34,.35), inset 0 1px 0 #fff; backdrop-filter: blur(6px); }
        .lp-hero-tag-txt { display: inline-flex; align-items: center; gap: 9px; font-size: 13.5px; font-weight: 600; color: ${INK}; letter-spacing: .01em; }
        .lp-hero-tag-dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, #F5D88A, #D4A23C); box-shadow: 0 0 0 3px rgba(240,202,108,.25); }
        .lp-hero-tag-dot::after { content: ""; position: absolute; inset: -3px; border-radius: 50%; border: 1.5px solid rgba(212,162,60,.55); animation: lpTagPulse 2.4s ease-out infinite; }
        @keyframes lpTagPulse { 0% { transform: scale(.8); opacity: .9; } 100% { transform: scale(2.1); opacity: 0; } }
        .lp-hero-tag-zone { display: inline-flex; align-items: center; font-size: 12.5px; font-weight: 700; letter-spacing: .02em; color: #fff; padding: 6px 13px; border-radius: 999px; background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.2); white-space: nowrap; }
        @media (max-width: 480px) { .lp-hero-tag { display: inline-grid; justify-items: start; padding: 10px 12px; gap: 8px; border-radius: 18px; } .lp-hero-tag-txt { font-size: 12.5px; } .lp-hero-tag-zone { font-size: 11.5px; padding: 5px 11px; } }
        @media (prefers-reduced-motion: reduce) { .lp-hero-tag-dot::after { animation: none; display: none; } }
        @media (max-width: 480px) { .lp-gold-tag.hero-sub { white-space: normal; text-wrap: balance; line-height: 1.4; border-radius: 16px; padding: 7px 14px; } .lp-gold-tag.hero-sub::before { flex-shrink: 0; } }
        .lp-tag-bordeaux { background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%); box-shadow: 0 10px 24px -12px rgba(150,18,59,.75), inset 0 1px 0 rgba(255,255,255,.18); }
        .lp-tag-ink { background: linear-gradient(120deg, #4A1830 0%, #2A0E1B 100%); box-shadow: 0 10px 24px -12px rgba(42,14,27,.7), inset 0 1px 0 rgba(255,255,255,.12); }
        .lp-tag-rose { background: linear-gradient(120deg, #E0457A 0%, #C51950 100%); box-shadow: 0 10px 24px -12px rgba(197,25,80,.7), inset 0 1px 0 rgba(255,255,255,.22); }
        .lp-tag-bordeaux::before, .lp-tag-ink::before, .lp-tag-rose::before { background: #F0CA6C !important; box-shadow: 0 0 0 3px rgba(240,202,108,.25) !important; }
        .lp-gold-tag::before { background: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.28); width: 7px; height: 7px; }
        .lp-crowd:hover { background-position: 100% 0; transform: translateY(-1px); box-shadow: 0 10px 22px -8px rgba(184,134,43,.85), inset 0 1px 0 rgba(255,255,255,.35); }
        .lp-h1 { margin: 0; font-size: clamp(40px, 5.6vw, 68px); font-weight: 600; line-height: 1.04; letter-spacing: -0.03em; color: ${INK}; }
        .lp-h2 { margin: 0; font-size: clamp(30px, 3.6vw, 44px); font-weight: 600; line-height: 1.1; letter-spacing: -0.025em; color: ${INK}; }
        .lp-lead { margin: 0; font-size: 19px; line-height: 1.5; color: ${MUTED}; }
        .lp-hero-grid { display: grid; grid-template-columns: 1fr 1.08fr; gap: 64px; align-items: center; }
        .lp-hero-channels { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; padding-top: 18px; border-top: 1px solid ${LINE}; font-size: 13px; color: ${MUTED}; width: 100%; max-width: 530px; }
        .lp-hero-channels img { opacity: .85; transition: opacity .26s ease; }
        .lp-hero-channels img:hover { opacity: 1; }
        .lp-soon-badge { margin-left: auto; font-size: 11px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: #8A5A0B; background: rgba(240,202,108,.28); border: 1px solid rgba(212,162,60,.45); padding: 3px 9px; border-radius: 999px; }
        .lp-soon-wrap { display: flex; justify-content: center; margin-top: 28px; }
        .lp-section.lp-cta-section { padding-bottom: 28px; }
        .lp-soon { position: relative; margin: 0; font-size: 30px; line-height: 1.1; color: ${INK}; transform: rotate(-1.5deg); padding: 0 4px; }
        .lp-soon-ink { display: inline-block; clip-path: inset(-20% 100% -20% 0); }
        .lp-soon .hl { color: ${PRIMARY}; padding: 0 2px; background: linear-gradient(rgba(240,202,108,.55), rgba(240,202,108,.55)) no-repeat 0 85% / 0% 38%; }
        .lp-quill { position: absolute; left: 0; bottom: .32em; color: ${PRIMARY}; opacity: 0; pointer-events: none; }
        .lp-soon.is-writing .lp-soon-ink { animation: lpWrite 2.8s cubic-bezier(.45,.05,.55,.95) .2s forwards; }
        .lp-soon.is-writing .lp-quill { animation: lpQuill 2.8s cubic-bezier(.45,.05,.55,.95) .2s forwards; }
        .lp-soon.is-writing .hl { transition: background-size .45s ease 3.05s; background-size: 100% 38%; }
        @keyframes lpWrite { to { clip-path: inset(-20% 0 -20% 0); } }
        @keyframes lpQuill {
          0% { left: 0; opacity: 0; transform: translateY(0) rotate(0); }
          4% { opacity: 1; }
          15% { transform: translateY(-5px) rotate(-8deg); }
          30% { transform: translateY(1px) rotate(4deg); }
          45% { transform: translateY(-4px) rotate(-6deg); }
          60% { transform: translateY(2px) rotate(5deg); }
          75% { transform: translateY(-5px) rotate(-7deg); }
          92% { left: 100%; opacity: 1; transform: translateY(0) rotate(0); }
          100% { left: 100%; opacity: 0; transform: translate(8px, -10px) rotate(-12deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp-soon-ink { clip-path: none; } .lp-soon .hl { background-size: 100% 38%; } .lp-quill { display: none; }
        }
        @media (max-width: 640px) { .lp-soon { font-size: 22px; } }
        .lp-scroll-cue { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 13px; font-weight: 500; color: ${MUTED}; text-decoration: none; }
        .lp-scroll-cue svg { animation: lpCue 1.8s ease-in-out infinite; }
        .lp-scroll-cue:hover { color: ${PRIMARY}; }
        @keyframes lpCue { 0%,100% { transform: translateY(0); opacity: .6; } 50% { transform: translateY(5px); opacity: 1; } }
        .lp-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 1040px; margin: 0 auto; }
        .lp-feat { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-radius: 18px; background: #FFF8F3; border: 1px solid transparent; transition: background-color .26s ease, border-color .26s ease, transform .26s ease; }
        .lp-feat:hover { background: #fff; border-color: ${LINE}; transform: translateY(-2px); }
        .lp-feat-icon { width: 42px; height: 42px; flex-shrink: 0; border-radius: 12px; background: #FBEEF2; color: ${PRIMARY}; display: flex; align-items: center; justify-content: center; transition: background-color .26s ease, color .26s ease; }
        .lp-feat:hover .lp-feat-icon { background: ${PRIMARY}; color: #fff; }
        .lp-feat-title { font-size: 16px; font-weight: 600; color: ${INK}; letter-spacing: -0.01em; }
        .lp-feat-desc { font-size: 14px; color: ${MUTED}; margin-top: 2px; }
        .lp-bento { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; max-width: 1120px; margin: 0 auto; }
        .lp-big, .lp-bento .lp-feat { opacity: 0; }
        .lp-bento.hp-vis .lp-big, .lp-bento.hp-vis .lp-feat { opacity: 1; animation: lpCardIn .7s cubic-bezier(.22,.61,.36,1) backwards; }
        @keyframes lpCardIn { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        .lp-big { position: relative; display: flex; flex-direction: column; padding: 14px 14px 24px; border-radius: 24px; background: #fff;
          border: 1px solid ${LINE}; box-shadow: 0 1px 2px rgba(42,14,27,.04); transition: transform .35s cubic-bezier(.22,.61,.36,1), box-shadow .35s ease, border-color .35s ease; }
        .lp-big:hover { transform: translateY(-6px); border-color: #EBCFD8; box-shadow: 0 30px 60px -34px rgba(92,10,34,.38); }
        .lp-big-visual { height: 190px; border-radius: 16px; background: linear-gradient(160deg, #FFF8F3 0%, #FBEEF2 100%); padding: 18px; overflow: hidden; margin-bottom: 20px; display: flex; flex-direction: column; justify-content: center; }
        .lp-big-icon { margin: 0 10px 12px; width: 36px; height: 36px; border-radius: 10px; background: #FBEEF2; color: ${PRIMARY}; display: flex; align-items: center; justify-content: center; transition: background .3s ease, color .3s ease, transform .3s ease; }
        .lp-big:hover .lp-big-icon { background: ${PRIMARY}; color: #fff; transform: rotate(-6deg); }
        .lp-big-title { margin: 0 10px 6px; font-size: 20px; font-weight: 600; letter-spacing: -0.015em; color: ${INK}; }
        .lp-big-desc { margin: 0 10px; font-size: 15px; line-height: 1.5; color: ${MUTED}; }
        .bv-cal { display: flex; flex-direction: column; gap: 12px; }
        .bv-cal-row { display: flex; align-items: center; gap: 10px; }
        .bv-cal-name { width: 74px; font-size: 11px; font-weight: 600; color: ${INK}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .bv-cal-track { position: relative; flex: 1; height: 22px; border-radius: 7px; background: rgba(255,255,255,.75); }
        .bv-cal-bar { position: absolute; top: 4px; bottom: 4px; border-radius: 5px; transform-origin: left; transform: scaleX(0); }
        .lp-bento.hp-vis .bv-cal-bar { animation: bvGrow .8s cubic-bezier(.22,.61,.36,1) both; }
        @keyframes bvGrow { to { transform: scaleX(1); } }
        .bv-price { display: flex; flex-direction: column; gap: 6px; }
        .bv-price-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 600; color: ${MUTED}; }
        .bv-price-chip { background: #fff; color: ${INK}; padding: 4px 10px; border-radius: 999px; font-weight: 500; }
        .bv-price-chip b { color: ${PRIMARY}; font-weight: 700; }
        .bv-spark { width: 100%; height: 92px; overflow: visible; }
        .bv-spark-line { stroke-dasharray: 420; stroke-dashoffset: 420; }
        .bv-spark-fill, .bv-spark-dot { opacity: 0; }
        .lp-bento.hp-vis .bv-spark-line { animation: bvDraw 1.6s cubic-bezier(.45,.05,.25,1) .4s forwards; }
        .lp-bento.hp-vis .bv-spark-fill { animation: bvFade .8s ease 1.2s forwards; }
        .lp-bento.hp-vis .bv-spark-dot { animation: bvFade .4s ease 1.9s forwards, bvPulse 2.2s ease-in-out 2.4s infinite; transform-origin: 300px 8px; }
        @keyframes bvDraw { to { stroke-dashoffset: 0; } }
        @keyframes bvFade { to { opacity: 1; } }
        @keyframes bvPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.35); } }
        .bv-price-days { display: flex; justify-content: space-between; font-size: 10px; color: #B79AA4; padding: 0 2px; }
        .bv-chat { display: flex; flex-direction: column; gap: 8px; }
        .bv-msg { max-width: 82%; font-size: 12.5px; line-height: 1.4; padding: 8px 12px; border-radius: 14px; opacity: 0; }
        .bv-in { align-self: flex-start; background: #fff; color: ${INK}; border-bottom-left-radius: 4px; }
        .bv-out { align-self: flex-end; background: ${PRIMARY}; color: #fff; border-bottom-right-radius: 4px; }
        .bv-typing { align-self: flex-start; display: flex; gap: 4px; background: #fff; padding: 9px 12px; border-radius: 14px; opacity: 0; }
        .bv-typing i { width: 6px; height: 6px; border-radius: 50%; background: #C9A9B3; animation: bvDot 1.2s ease-in-out infinite; }
        .bv-typing i:nth-child(2) { animation-delay: .15s; } .bv-typing i:nth-child(3) { animation-delay: .3s; }
        .lp-bento.hp-vis .bv-msg, .lp-bento.hp-vis .bv-typing { animation: bvPop .5s cubic-bezier(.22,.61,.36,1) forwards; }
        @keyframes bvPop { from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes bvDot { 0%,60%,100% { transform: translateY(0); opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
        .bv-pop { opacity: 0; }
        .lp-bento.hp-vis .bv-pop { animation: bvPop .5s cubic-bezier(.22,.61,.36,1) forwards; }
        .bv-ok { width: 16px; height: 16px; border-radius: 50%; background: ${PRIMARY}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transform: scale(0); }
        .lp-bento.hp-vis .bv-ok { animation: bvTick .4s cubic-bezier(.34,1.56,.64,1) forwards; }
        @keyframes bvTick { to { transform: scale(1); } }
        .bv-chip { background: #FBEEF2; color: ${PRIMARY_DARK}; padding: 3px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600; white-space: nowrap; }
        .bv-sync { display: flex; align-items: center; gap: 4px; }
        .bv-sync-src { flex-shrink: 0; background: #fff; border-radius: 14px; padding: 10px 12px; font-size: 10.5px; color: ${MUTED}; box-shadow: 0 10px 24px -16px rgba(92,10,34,.4); }
        .bv-sync-src b { display: block; margin-top: 2px; font-size: 13px; color: ${INK}; white-space: nowrap; }
        .bv-sync-lines { flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
        .bv-sync-row { display: flex; align-items: center; gap: 6px; }
        .bv-sync-wire { flex: 1; min-width: 14px; height: 2px; opacity: .55; background: repeating-linear-gradient(90deg, ${PRIMARY} 0 6px, transparent 6px 12px); background-size: 24px 2px; animation: bvFlow .9s linear infinite; }
        @keyframes bvFlow { from { background-position: 0 0; } to { background-position: 24px 0; } }
        .bv-sync-ch { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 104px; height: 30px; padding: 0 7px 0 11px; background: #fff; border-radius: 999px; }
        .bv-tasks { background: #fff; border-radius: 14px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
        .bv-task-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: ${INK}; }
        .bv-task { display: flex; align-items: center; gap: 9px; font-size: 12px; color: ${INK}; white-space: nowrap; overflow: hidden; }
        .bv-box { width: 16px; height: 16px; border-radius: 5px; border: 1.5px solid #E2CCD3; flex-shrink: 0; position: relative; }
        .bv-box .bv-ok { position: absolute; inset: -1.5px; width: auto; height: auto; }
        .bv-ok-sq { border-radius: 5px; }
        .bv-prog { height: 5px; border-radius: 999px; background: #F3E6EA; overflow: hidden; margin-top: 2px; }
        .bv-prog i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, ${PRIMARY}, ${GOLD}); transform-origin: left; transform: scaleX(0); }
        .lp-bento.hp-vis .bv-prog i { animation: bvGrow 1.6s cubic-bezier(.45,.05,.25,1) forwards; }
        .bv-team { display: flex; flex-direction: column; gap: 8px; }
        .bv-member { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 12px; padding: 6px 10px 6px 7px; }
        .bv-av { position: relative; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 700; flex-shrink: 0; }
        .bv-av::after { content: ""; position: absolute; right: -1px; bottom: -1px; width: 8px; height: 8px; border-radius: 50%; background: #2FB37A; border: 2px solid #fff; }
        .bv-member:nth-child(2) .bv-av::after { animation: bvOnline 2s ease-in-out infinite; }
        @keyframes bvOnline { 0%,100% { box-shadow: 0 0 0 0 rgba(47,179,122,.5); } 50% { box-shadow: 0 0 0 4px rgba(47,179,122,0); } }
        .bv-member-name { flex: 1; font-size: 12.5px; font-weight: 600; color: ${INK}; }
        .bv-role { font-size: 10.5px; font-weight: 600; padding: 3px 10px; border-radius: 999px; }
        .bv-ai { display: flex; flex-direction: column; gap: 8px; }
        .bv-ai-q { align-self: flex-end; max-width: 86%; background: ${INK}; color: #fff; font-size: 12px; line-height: 1.4; padding: 8px 12px; border-radius: 14px 14px 4px 14px; }
        .bv-ai-a { align-self: flex-start; max-width: 94%; display: flex; gap: 8px; background: #fff; color: ${INK}; font-size: 12px; line-height: 1.45; padding: 9px 12px; border-radius: 14px 14px 14px 4px; clip-path: inset(0 100% 0 0 round 14px); }
        .bv-ai-a b { color: ${PRIMARY}; font-weight: 700; }
        .lp-bento.hp-vis .bv-ai-a { animation: bvReveal 1s steps(18, end) forwards; }
        @keyframes bvReveal { to { clip-path: inset(0 0 0 0 round 14px); } }
        .bv-ai-chips { display: flex; gap: 6px; }
        .bv-ai-chips span { font-size: 10.5px; font-weight: 600; color: ${PRIMARY_DARK}; background: rgba(255,255,255,.8); border: 1px solid #EBCFD8; padding: 3px 10px; border-radius: 999px; }
        .bv-stats { display: flex; align-items: stretch; gap: 14px; height: 100%; min-height: 110px; }
        .bv-kpis { display: flex; flex-direction: column; justify-content: center; gap: 8px; }
        .bv-kpi { background: #fff; border-radius: 12px; padding: 7px 11px; font-size: 10.5px; color: ${MUTED}; white-space: nowrap; }
        .bv-kpi b { display: block; font-size: 16px; color: ${INK}; letter-spacing: -0.01em; }
        .bv-kpi em { font-style: normal; font-size: 10px; font-weight: 700; color: #1F8F5F; }
        .bv-bars { flex: 1; display: flex; align-items: flex-end; gap: 6px; padding-top: 6px; }
        .bv-bars i { flex: 1; border-radius: 5px 5px 2px 2px; background: linear-gradient(180deg, ${PRIMARY}, #E8789A); transform-origin: bottom; transform: scaleY(0); }
        .bv-bars i:last-child { background: linear-gradient(180deg, #E9C46A, #D4A23C); }
        .lp-bento.hp-vis .bv-bars i { animation: bvGrowY .8s cubic-bezier(.22,.61,.36,1) forwards; }
        @keyframes bvGrowY { to { transform: scaleY(1); } }
        .bv-doc { position: relative; background: #fff; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; box-shadow: 0 12px 26px -18px rgba(92,10,34,.4); }
        .bv-doc-head { display: flex; gap: 5px; font-size: 11.5px; font-weight: 700; color: ${INK}; margin-bottom: 2px; }
        .bv-doc-head span { font-weight: 500; color: #A88C96; }
        .bv-line { display: flex; justify-content: space-between; gap: 10px; font-size: 11.5px; color: ${MUTED}; white-space: nowrap; }
        .bv-line.total { border-top: 1px dashed #E8D5DB; padding-top: 7px; margin-top: 1px; color: ${INK}; font-weight: 600; }
        .bv-line.total b { color: ${PRIMARY}; }
        .bv-stamp { position: absolute; top: -9px; right: 10px; font-size: 10.5px; font-weight: 700; color: ${BURGUNDY}; background: ${GOLD}; padding: 4px 10px; border-radius: 999px; transform: rotate(-6deg) scale(0); opacity: 0; box-shadow: 0 6px 14px -8px rgba(92,10,34,.5); }
        .lp-bento.hp-vis .bv-stamp { animation: bvStamp .45s cubic-bezier(.34,1.56,.64,1) forwards; }
        @keyframes bvStamp { from { opacity: 0; transform: rotate(-6deg) scale(1.6); } to { opacity: 1; transform: rotate(-6deg) scale(1); } }
        @media (prefers-reduced-motion: reduce) {
          .bv-pop, .bv-stamp { opacity: 1 !important; animation: none !important; }
          .bv-ok, .bv-bars i, .bv-prog i { transform: none !important; animation: none !important; }
          .bv-stamp { transform: rotate(-6deg) !important; }
          .bv-ai-a { clip-path: none !important; animation: none !important; }
          .bv-sync-wire, .bv-av::after { animation: none !important; }
        }
        .lp-more { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .lp-bento .lp-feat { background: #fff; border: 1px solid ${LINE}; }
        .lp-bento .lp-feat:hover { border-color: #EBCFD8; box-shadow: 0 18px 36px -26px rgba(92,10,34,.35); }
        .lp-bento .lp-feat:hover .lp-feat-icon { transform: rotate(-6deg) scale(1.05); }
        .lp-feat-icon { transition: background-color .26s ease, color .26s ease, transform .26s ease !important; }
        @media (prefers-reduced-motion: reduce) {
          .lp-big, .lp-bento .lp-feat, .bv-msg, .bv-typing, .bv-spark-fill, .bv-spark-dot { opacity: 1 !important; animation: none !important; }
          .bv-cal-bar { transform: none !important; animation: none !important; } .bv-spark-line { stroke-dashoffset: 0 !important; animation: none !important; }
        }
        .lp-flow { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .lp-flow-line { position: absolute; top: 24px; left: 16.66%; right: 16.66%; height: 2px; border-radius: 2px; background: #EBD9DF; overflow: hidden; }
        .lp-flow-line::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, ${PRIMARY}, ${GOLD}); transform-origin: left; transform: scaleX(0); }
        .lp-flow.hp-vis .lp-flow-line::after { animation: bvGrow 1.7s cubic-bezier(.45,.05,.25,1) .25s forwards; }
        .lp-flow-step { display: flex; flex-direction: column; align-items: center; gap: 22px; }
        .lp-flow-num { position: relative; z-index: 1; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 600; background: #fff; color: #B79AA4; border: 2px solid #EBD9DF; }
        .lp-flow.hp-vis .lp-flow-num { animation: flowOn .5s cubic-bezier(.34,1.56,.64,1) forwards; }
        .lp-flow-num::after { content: ""; position: absolute; inset: -2px; border-radius: 50%; border: 2px solid ${GOLD}; opacity: 0; }
        .lp-flow-step.is-active .lp-flow-num::after { animation: flowRing 1.8s ease-out infinite; }
        @keyframes flowOn { 0% { transform: scale(.85); } 60% { transform: scale(1.12); } 100% { transform: scale(1); background: ${INK}; color: ${GOLD}; border-color: ${INK}; box-shadow: 0 10px 24px -10px rgba(42,14,27,.55); } }
        @keyframes flowRing { 0% { opacity: .9; transform: scale(1); } 70%,100% { opacity: 0; transform: scale(1.6); } }
        .lp-flow-card { position: relative; overflow: hidden; width: 100%; display: flex; flex-direction: column; padding: 14px 14px 28px; border-radius: 24px; background: #fff; border: 1px solid ${LINE}; opacity: 0; transition: transform .35s cubic-bezier(.22,.61,.36,1), box-shadow .35s ease, border-color .35s ease; }
        .lp-flow.hp-vis .lp-flow-card { opacity: 1; animation: lpCardIn .7s cubic-bezier(.22,.61,.36,1) backwards; }
        .lp-flow-card:hover { transform: translateY(-6px); border-color: #EBCFD8; box-shadow: 0 30px 60px -34px rgba(92,10,34,.38); }
        .lp-flow-visual { height: 204px; border-radius: 16px; background: radial-gradient(260px 160px at 100% 0%, rgba(240,202,108,.22), transparent 70%), linear-gradient(160deg, #FFF8F3 0%, #FBEEF2 100%); padding: 16px; overflow: hidden; margin-bottom: 18px; display: flex; flex-direction: column; justify-content: center; }
        .lp-flow-tag { font-size: 12px; font-weight: 600; color: #9A6B1E; background: #FFF1D6; padding: 4px 11px; border-radius: 999px; }
        .lp-flow-step.is-active .lp-flow-card { border-color: #E9C2CF; box-shadow: 0 30px 60px -36px rgba(92,10,34,.42); }
        .lp-flow-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 10px 10px; }
        .lp-flow-kicker { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #B79AA4; transition: color .3s ease; }
        .lp-flow-step.is-active .lp-flow-kicker { color: ${PRIMARY}; }
        .lp-flow-timer { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: transparent; }
        .lp-flow-timer i { display: block; height: 100%; background: linear-gradient(90deg, ${PRIMARY}, ${GOLD}); transform-origin: left; transform: scaleX(0); animation-name: bvGrow; animation-timing-function: linear; animation-fill-mode: forwards; }
        .fv-win { height: 100%; display: flex; flex-direction: column; border-radius: 12px; background: rgba(255,255,255,.55); border: 1px solid rgba(233,194,207,.7); box-shadow: 0 16px 34px -24px rgba(92,10,34,.45); overflow: hidden; }
        .fv-win-bar { display: flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px; background: rgba(255,255,255,.9); border-bottom: 1px solid rgba(233,194,207,.55); flex-shrink: 0; }
        .fv-win-bar i { width: 7px; height: 7px; border-radius: 50%; background: #EAD7DD; }
        .fv-win-bar i:first-child { background: #F2A7B8; } .fv-win-bar i:nth-child(2) { background: #F3D58E; }
        .fv-win-bar span { margin-left: 8px; font-size: 10.5px; font-weight: 600; color: #A88C96; letter-spacing: .02em; }
        .fv-win-body { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 10px; }
        .lp-flow-cta-row { display: flex; align-items: center; justify-content: center; gap: 24px; flex-wrap: wrap; }
        .lp-flow .bv-pop { opacity: 0; }
        .lp-flow.hp-vis .bv-pop { animation: bvPop .5s cubic-bezier(.22,.61,.36,1) forwards; }
        .lp-flow.hp-vis .bv-ok { animation: bvTick .4s cubic-bezier(.34,1.56,.64,1) forwards; }
        .lp-flow.hp-vis .bv-prog i { animation: bvGrow 1.4s cubic-bezier(.45,.05,.25,1) forwards; }
        .fv-import { display: flex; flex-direction: column; gap: 10px; }
        .fv-chans { display: flex; gap: 8px; padding-top: 4px; }
        .fv-chan { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center; height: 34px; padding: 0 10px; background: #fff; border-radius: 999px; }
        .fv-chan img { max-width: 100%; object-fit: contain; }
        .fv-chan .bv-ok { position: absolute; top: -5px; right: -3px; border: 2px solid #fff; width: 18px; height: 18px; }
        .fv-import-box { background: #fff; border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 7px; }
        .fv-import-head { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; color: ${INK}; }
        .fv-import-head b { color: ${PRIMARY}; }
        .fv-import-note { font-size: 10.5px; color: ${MUTED}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .fv-rules { display: flex; flex-direction: column; gap: 7px; }
        .fv-rule { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #fff; border-radius: 12px; padding: 8px 10px 8px 12px; font-size: 12px; color: ${INK}; white-space: nowrap; }
        .fv-rule span:first-child { overflow: hidden; text-overflow: ellipsis; }
        .fv-tog { position: relative; flex-shrink: 0; width: 32px; height: 18px; border-radius: 999px; background: #E6D6DB; }
        .fv-tog::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(42,14,27,.25); }
        .lp-flow.hp-vis .fv-tog { animation: togBg .3s ease forwards; animation-delay: var(--d); }
        .lp-flow.hp-vis .fv-tog::after { animation: togKnob .35s cubic-bezier(.34,1.56,.64,1) forwards; animation-delay: var(--d); }
        @keyframes togBg { to { background: ${PRIMARY}; } }
        @keyframes togKnob { to { transform: translateX(14px); } }
        .fv-dash { display: flex; align-items: center; gap: 14px; }
        .fv-ring { position: relative; flex-shrink: 0; width: 78px; height: 78px; }
        .fv-ring-arc { stroke-dasharray: 163.4; stroke-dashoffset: 163.4; }
        .lp-flow.hp-vis .fv-ring-arc { animation: fvArc 1.4s cubic-bezier(.45,.05,.25,1) 1.9s forwards; }
        @keyframes fvArc { to { stroke-dashoffset: 21.2; } }
        .fv-ring-val { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 8.5px; color: ${MUTED}; line-height: 1.1; }
        .fv-ring-val b { font-size: 15px; color: ${INK}; }
        .fv-kpis { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; }
        .fv-kpi { background: #fff; border-radius: 12px; padding: 7px 11px; display: grid; grid-template-columns: 1fr auto; align-items: baseline; column-gap: 6px; }
        .fv-kpi span { grid-column: 1 / -1; font-size: 10.5px; color: ${MUTED}; }
        .fv-kpi b { font-size: 15px; color: ${INK}; white-space: nowrap; }
        .fv-kpi b i { font-style: normal; color: #E0B24E; }
        .fv-kpi em { font-style: normal; font-size: 10px; font-weight: 700; color: #1F8F5F; white-space: nowrap; }
        .lp-flow-cta { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 52px; text-align: center; }
        .lp-flow-cta span { font-size: 14px; color: #A88C96; }
        @media (max-width: 960px) {
          .lp-flow { grid-template-columns: 1fr; gap: 28px; max-width: 460px; margin: 0 auto; }
          .lp-flow-line { left: 24px; right: auto; top: 24px; bottom: 24px; width: 2px; height: auto; }
          .lp-flow-line::after { transform-origin: top; transform: scaleY(0); }
          .lp-flow.hp-vis .lp-flow-line::after { animation: bvGrowY 1.7s cubic-bezier(.45,.05,.25,1) .25s forwards; }
          .lp-flow-step { flex-direction: row; align-items: flex-start; gap: 14px; }
          .lp-flow-num { flex-shrink: 0; }
        }
        @media (max-width: 640px) {
          .lp-flow-line, .lp-flow-num { display: none; }
          .lp-flow-visual { height: auto; min-height: 150px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp-flow-card, .lp-flow .bv-pop { opacity: 1 !important; animation: none !important; }
          .lp-flow-num { animation: none !important; background: ${INK} !important; color: ${GOLD} !important; border-color: ${INK} !important; }
          .lp-flow-num::after, .lp-flow-timer { display: none; }
          .lp-flow-line::after, .lp-flow .bv-ok, .lp-flow .bv-prog i { transform: none !important; animation: none !important; }
          .fv-tog { background: ${PRIMARY} !important; animation: none !important; } .fv-tog::after { transform: translateX(14px) !important; animation: none !important; }
          .fv-ring-arc { stroke-dashoffset: 21.2 !important; animation: none !important; }
        }
        .lp-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .lp-pr-assure { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 4px; }
        .lp-pr-assure span { display: inline-flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 600; color: ${INK}; background: #fff; border: 1px solid #F0DCE3; padding: 8px 14px; border-radius: 999px; }
        .lp-pr-assure svg { color: ${PRIMARY}; }
        .lp-pr { align-items: stretch; gap: 22px; }
        .lp-pr-card { position: relative; border-radius: 28px; opacity: 0; transition: transform .4s cubic-bezier(.22,.61,.36,1), box-shadow .4s ease; }
        .lp-pr.hp-vis .lp-pr-card { opacity: 1; animation: lpCardIn .8s cubic-bezier(.22,.61,.36,1) backwards; }
        .lp-pr-inner { position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column; gap: 22px; padding: 36px 30px; border-radius: 28px; background: #fff; border: 1px solid ${LINE}; color: ${INK}; }
        .lp-pr-card:not(.is-featured):hover { transform: translateY(-6px); }
        .lp-pr-card:not(.is-featured):hover .lp-pr-inner { border-color: #EBCFD8; box-shadow: 0 30px 60px -36px rgba(92,10,34,.4); }
        .lp-pr-card.is-featured { padding: 2px; background: linear-gradient(140deg, ${GOLD}, ${PRIMARY} 45%, #5C0A22 70%, ${GOLD}); background-size: 260% 260%; animation-name: none; box-shadow: 0 40px 80px -40px rgba(92,10,34,.65); transform: translateY(-14px); }
        .lp-pr.hp-vis .lp-pr-card.is-featured { animation: lpCardInUp .8s cubic-bezier(.22,.61,.36,1) backwards, prBorder 6s ease-in-out 1s infinite; }
        @keyframes lpCardInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(-14px); } }
        @keyframes prBorder { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        .lp-pr-card.is-featured:hover { transform: translateY(-20px); }
        .lp-pr-card.is-featured .lp-pr-inner { border: none; border-radius: 26px; padding: 42px 30px 38px; color: #fff; background: radial-gradient(380px 240px at 100% 0%, rgba(240,202,108,.16), transparent 70%), radial-gradient(360px 260px at 0% 100%, rgba(197,25,80,.28), transparent 70%), ${INK}; }
        .lp-pr-glow { position: absolute; inset: 10% 6% -6%; z-index: 0; border-radius: 40px; background: radial-gradient(closest-side, rgba(197,25,80,.35), transparent); filter: blur(24px); animation: prGlow 4s ease-in-out infinite; }
        @keyframes prGlow { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        .lp-pr-badge { position: absolute; top: 22px; right: 22px; display: inline-flex; align-items: center; gap: 6px; overflow: hidden; background: ${GOLD}; color: ${BURGUNDY}; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 999px; }
        .lp-pr-badge::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; left: -60%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.7), transparent); animation: prShine 3.2s ease-in-out 1.5s infinite; }
        @keyframes prShine { 0% { left: -60%; } 40%,100% { left: 130%; } }
        .lp-pr-name { font-size: 19px; font-weight: 600; }
        .lp-pr-desc { font-size: 15px; line-height: 1.45; color: ${MUTED}; }
        .is-featured .lp-pr-desc, .is-featured .lp-pr-unit { color: rgba(255,255,255,.7); }
        .lp-pr-price { display: flex; align-items: baseline; gap: 8px; }
        .lp-pr-amount { font-size: 50px; font-weight: 600; letter-spacing: -0.035em; line-height: 1; }
        .is-featured .lp-pr-amount { background: linear-gradient(120deg, #fff 30%, #F5D88A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; }
        .lp-pr-unit { font-size: 15px; color: ${MUTED}; }
        .lp-pr-micro { text-align: center; font-size: 12.5px; color: #A88C96; }
        .is-featured .lp-pr-micro { color: rgba(255,255,255,.6); }
        .lp-pr-cta-main { position: relative; overflow: hidden; box-shadow: 0 14px 30px -14px rgba(240,202,108,.7); }
        .lp-pr-cta-main::after { content: ""; position: absolute; top: 0; bottom: 0; width: 35%; left: -50%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent); animation: prShine 3.6s ease-in-out 2.2s infinite; }
        .lp-pr-sep { height: 1px; background: ${LINE}; }
        .is-featured .lp-pr-sep { background: rgba(255,255,255,.14); }
        .lp-pr-list { display: flex; flex-direction: column; gap: 13px; }
        .lp-pr-item { display: flex; align-items: flex-start; gap: 10px; font-size: 15px; line-height: 1.4; color: #43222F; opacity: 0; }
        .is-featured .lp-pr-item { color: rgba(255,255,255,.92); }
        .lp-pr.hp-vis .lp-pr-item { animation: prItem .45s cubic-bezier(.22,.61,.36,1) forwards; }
        @keyframes prItem { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: none; } }
        .lp-pr-check { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; margin-top: 1px; background: #FBEEF2; display: flex; align-items: center; justify-content: center; }
        .is-featured .lp-pr-check { background: rgba(240,202,108,.18); }
        .lp-pr-inner { overflow: hidden; gap: 20px !important; }
        .lp-pr-head { display: flex; align-items: center; gap: 12px; }
        .is-featured .lp-pr-head { padding-right: 120px; }
        @media (max-width: 640px) { .lp-pr-inner { padding: 30px 22px !important; } }
        .lp-pr-head > div { display: flex; flex-direction: column; gap: 3px; }
        .lp-pr-icon { width: 40px; height: 40px; flex-shrink: 0; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: #FBEEF2; color: ${PRIMARY}; box-shadow: inset 0 0 0 1px rgba(197,25,80,.12); }
        .lp-pr-enterprise .lp-pr-icon { background: ${INK}; color: ${GOLD}; box-shadow: none; }
        .is-featured .lp-pr-icon { background: linear-gradient(140deg, #F5D88A, #D4A23C); color: ${BURGUNDY}; box-shadow: 0 10px 22px -10px rgba(240,202,108,.8); }
        .lp-pr-desc { font-size: 14px !important; }
        .lp-pr-chips { display: flex; flex-wrap: wrap; gap: 8px; }
        .lp-pr-chips span { font-size: 12.5px; font-weight: 600; padding: 6px 11px; border-radius: 999px; background: #FFF8F3; border: 1px solid #F0DCE3; color: ${INK}; }
        .is-featured .lp-pr-chips span { background: rgba(255,255,255,.07); border-color: rgba(255,255,255,.16); color: #fff; }
        .lp-pr-pricebox { display: flex; flex-direction: column; gap: 6px; padding: 4px 0 2px; }
        
        .lp-pr-enterprise .lp-pr-amount { font-size: 44px; }
        .lp-pr-price-note { font-size: 13px; color: ${MUTED}; }
        .is-featured .lp-pr-price-note { color: rgba(255,255,255,.7); }
        .lp-pr-cta { display: inline-flex !important; align-items: center; justify-content: center; gap: 8px; }
        .lp-pr-arrow { transition: transform .25s ease; }
        .lp-pr-cta:hover .lp-pr-arrow { transform: translateX(4px); }
        .lp-pr-list { padding-top: 20px; border-top: 1px dashed #EBD3DB; }
        .is-featured .lp-pr-list { border-top-color: rgba(255,255,255,.18); }
        .lp-pr-inherit { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${PRIMARY}; }
        .is-featured .lp-pr-inherit { color: ${GOLD}; }
        .lp-pr-benefits { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 56px; }
        .lp-pr-benefit { display: flex; gap: 14px; align-items: flex-start; padding: 20px 22px; border-radius: 20px; background: rgba(255,255,255,.7); border: 1px solid #F0DCE3; opacity: 0; transition: background .3s ease, transform .3s ease; }
        .lp-pr-benefits.hp-vis .lp-pr-benefit { opacity: 1; animation: lpCardIn .7s cubic-bezier(.22,.61,.36,1) backwards; }
        .lp-pr-benefit:hover { background: #fff; transform: translateY(-3px); }
        .lp-pr-benefit-icon { width: 40px; height: 40px; flex-shrink: 0; border-radius: 12px; background: #FBEEF2; color: ${PRIMARY}; display: flex; align-items: center; justify-content: center; }
        .lp-pr-benefit-t { font-size: 16px; font-weight: 600; color: ${INK}; margin-bottom: 3px; }
        .lp-pr-benefit-d { font-size: 14px; line-height: 1.5; color: ${MUTED}; }
        @media (max-width: 960px) {
          .lp-pr { max-width: 480px; margin: 0 auto; gap: 26px; }
          .lp-pr-card.is-featured, .lp-pr-card.is-featured:hover { transform: none; }
          @keyframes lpCardInUp { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
          .lp-pr-card.is-featured { order: -1; }
          .lp-pr-benefits { grid-template-columns: 1fr; max-width: 480px; margin-left: auto; margin-right: auto; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp-pr-card, .lp-pr-item, .lp-pr-benefit { opacity: 1 !important; animation: none !important; }
          .lp-pr-glow, .lp-pr-badge::after, .lp-pr-cta-main::after { animation: none !important; display: none; }
        }
        .lp-sec-head { display: grid; grid-template-columns: 1.15fr 1fr; gap: 56px; align-items: end; max-width: 1120px; margin: 0 auto 64px; }
        .lp-sec-head-l { display: flex; flex-direction: column; gap: 16px; }
        .lp-sec-head-l .lp-h2 { max-width: 600px; }
        .lp-sec-head-r { display: flex; flex-direction: column; gap: 16px; align-items: flex-start; padding-bottom: 6px; }
        .lp-sec-head-r .lp-lead { font-size: 17px; max-width: 470px; }
        .lp-cats { display: flex; flex-direction: column; gap: 60px; max-width: 1120px; margin: 0 auto; }
        .lp-cat-head { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
        .lp-cat-num { font-size: 13px; font-weight: 700; letter-spacing: .06em; color: ${PRIMARY}; font-variant-numeric: tabular-nums; padding: 5px 10px; border-radius: 999px; background: #FBEEF2; }
        .lp-cat-title { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.015em; color: ${INK}; white-space: nowrap; }
        .lp-cat-rule { flex: 1; height: 1px; background: ${LINE}; transform-origin: left; transform: scaleX(0); transition: transform 1.1s cubic-bezier(.22,.61,.36,1) .25s; }
        .lp-cat-head.hp-vis .lp-cat-rule { transform: scaleX(1); }
        .lp-cat-desc { margin: 0; font-size: 15px; color: ${MUTED}; max-width: 340px; text-align: right; }
        .lp-big-head { display: flex; align-items: center; gap: 10px; margin: 0 10px 8px; }
        .lp-big-head .lp-big-icon, .lp-big-head .lp-big-title { margin: 0; }
        .lp-big-head .lp-big-icon { width: 32px; height: 32px; flex-shrink: 0; }
        .lp-big-head .lp-big-title { font-size: 19px; }
        @media (max-width: 960px) {
          .lp-sec-head { grid-template-columns: 1fr; gap: 18px; margin-bottom: 48px; }
          .lp-cat-desc { display: none; }
        }
        @media (max-width: 640px) {
          .lp-cats { gap: 44px; }
          .lp-cat-title { font-size: 19px; white-space: normal; }
          .lp-cat-rule { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .lp-cat-rule { transform: none; transition: none; } }
        .lp-pricing { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; align-items: stretch; }
        .lp-section { padding: 104px 48px; }
        .lp-mark { color: ${PRIMARY}; position: relative; white-space: nowrap; }
        .lp-mark::after { content: ""; position: absolute; left: 0; right: 0; bottom: .06em; height: .14em; background: ${GOLD}; border-radius: 4px; z-index: -1; opacity: .85; transform-origin: left; animation: lpUnderline .9s cubic-bezier(.22,.61,.36,1) .5s both; }
        @keyframes lpUnderline { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .hr-title { display: grid; }
        .hr-line { grid-area: 1 / 1; opacity: 0; transform: translateY(14px); transition: opacity .7s ease, transform .7s cubic-bezier(.22,.61,.36,1); pointer-events: none; }
        .hr-line.is-on { opacity: 1; transform: none; pointer-events: auto; }
        .hr-lead { white-space: nowrap; }
        .hr-line .lp-mark::after { animation: none; transform: scaleX(0); }
        .hr-line.is-on .lp-mark::after { animation: lpUnderline .9s cubic-bezier(.22,.61,.36,1) .35s both; }
        @media (prefers-reduced-motion: reduce) { .hr-line { transition: none; transform: none; } }
        .lp-chip { display: inline-flex; align-items: center; padding: 10px 18px; border-radius: 999px; background: #fff; border: 1px solid ${LINE}; font-size: 15px; font-weight: 500; color: ${INK}; }
        .lp-logo-chip { height: 52px; padding: 0 22px; transition: transform .26s ease, box-shadow .26s ease; }
        .lp-logo-chip:hover { transform: translateY(-2px); box-shadow: 0 10px 24px -14px rgba(92,10,34,.3); }
        .lp-step-num { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: ${INK}; color: ${GOLD}; font-weight: 600; font-size: 17px; }
        @media (max-width: 960px) {
          .lp-hero-grid { grid-template-columns: 1fr; gap: 48px; }
          .lp-scroll-cue { display: none; }
          .lp-steps, .lp-pricing { grid-template-columns: 1fr; }
          .lp-features { grid-template-columns: repeat(2, 1fr); }
          .lp-bento { grid-template-columns: 1fr 1fr; }
          .lp-bento .lp-big:last-of-type { grid-column: 1 / -1; }
          .lp-more { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .lp-section { padding: 72px 20px; }
          .lp-nav { padding: 12px 16px !important; gap: 10px !important; }
          .lp-nav .hp-btn-sm { padding: 8px 13px; font-size: 13.5px; }
          .lp-nav .hp-wordmark { font-size: 20px !important; }
          .lp-nav-links, .lp-nav-login { display: none !important; }
          .lp-footer { flex-direction: column; text-align: center; }
          .lp-features { grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .lp-feat { flex-direction: column; text-align: center; gap: 8px; padding: 14px 6px; }
          .lp-feat-icon { width: 38px; height: 38px; }
          .lp-feat-title { font-size: 13px; line-height: 1.25; }
          .lp-feat-desc { display: none; }
          .lp-bento { grid-template-columns: 1fr; gap: 12px; }
          .lp-bento .lp-big:last-of-type { grid-column: auto; }
          .lp-big-visual { height: auto; min-height: 150px; }
          .lp-big-title { font-size: 18px; }
          .lp-more { grid-template-columns: repeat(3, 1fr); gap: 8px; }
        }
      ` }} />

      {/* ── EN-TÊTE ── */}
      <header className={`hp-header lp-nav${scrolled ? " is-scrolled" : ""}${hidden ? " is-hidden" : ""}`} style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 30,
        display: "flex", alignItems: "center", gap: 36, padding: "16px 48px",
        background: scrolled ? undefined : "transparent",
      }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}>
          <span className="hp-wordmark" style={{ fontSize: 22 }}>Host <span className="hp-wordmark-pro">Pro</span></span>
        </Link>
        <nav className="lp-nav-links" style={{ display: "flex", gap: 26 }}>
          <a href="#fonctionnalites" className="lp-nav-link">Fonctionnalités</a>
          <a href="#comment" className="lp-nav-link">Comment ça marche</a>
          <a href="#tarifs" className="lp-nav-link">Tarifs</a>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <Link href="/crowdfunding" className="hp-btn hp-btn-sm lp-crowd">Crowdfunding</Link>
          <Link href="/login" className="hp-btn hp-btn-ghost hp-btn-sm lp-nav-login">Connexion</Link>
          <Link href="/register" className="hp-btn hp-btn-primary hp-btn-sm">Essai gratuit</Link>
        </div>
      </header>

      {/* ── HÉRO ── */}
      <section className="lp-section hp-section-warm" style={{ paddingTop: 150, paddingBottom: 112, position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -160, right: -120, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,202,108,.28) 0%, transparent 70%)" }} />
        <div className="lp-hero-grid" style={{ ...wrap, position: "relative" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
            <span className="lp-hero-tag hero-sub">
              <span className="lp-hero-tag-txt"><span className="lp-hero-tag-dot" aria-hidden="true" />Pour les hôtes et conciergeries</span>
              <span className="lp-hero-tag-zone">Côte d&apos;Azur &amp; Monaco</span>
            </span>
            <h1 className="lp-h1 hero-title hr-title" style={{ isolation: "isolate" }} aria-live="polite">
              {HERO_SLIDES.map((sl, i) => (
                <span key={sl.mark} className={`hr-line${i === slide ? " is-on" : ""}`} aria-hidden={i !== slide}>
                  <span className="hr-lead">{sl.lead.trim()}</span> <span className="lp-mark">{sl.mark}</span>.
                </span>
              ))}
            </h1>
            <p className="lp-lead hero-sub" style={{ maxWidth: 530 }}>
              Host Pro orchestre tout le quotidien de vos locations saisonnières, depuis un seul écran.
            </p>
            <div className="hero-cta" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/register" className="hp-btn hp-btn-primary hp-btn-lg">Démarrer mon essai gratuit</Link>
              <a href="#comment" className="hp-btn hp-btn-secondary hp-btn-lg">Voir comment ça marche</a>
            </div>
            <p className="hero-note" style={{ margin: 0, fontSize: 14, color: MUTED }}>14 jours d&apos;essai · Sans carte bancaire · Sans engagement</p>
            <div className="hero-note lp-hero-channels">
              <span>Connecté à</span>
              {CHANNELS.map((c) => (
                <img key={c.name} src={c.src} alt={c.name} style={{ height: Math.round(c.h * 0.8), width: "auto", display: "block" }} />
              ))}
            </div>
          </div>
          <div className="hero-partners" style={{ display: "flex", justifyContent: "center" }}>
            <HeroScene slide={slide} onSelect={setSlide} />
          </div>
        </div>
        <a href="#fonctionnalites" className="lp-scroll-cue" aria-label="Découvrir les fonctionnalités">
          <span>Découvrir Host Pro</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </a>
      </section>

      {/* ── FONCTIONNALITÉS ── */}
      <section id="fonctionnalites" className="lp-section hp-section-white">
        <div style={wrap}>
          <div className="lp-sec-head hp-reveal">
            <div className="lp-sec-head-l">
              <span className="hp-eyebrow lp-gold-tag">La plateforme</span>
              <h2 className="lp-h2">Calendrier, messages, ménage, comptes. Enfin <span className="lp-mark">au même endroit</span>.</h2>
            </div>
            <div className="lp-sec-head-r">
              <p className="lp-lead">Neuf outils pensés pour la location courte durée, qui travaillent ensemble. Une réservation tombe sur Airbnb&nbsp;: le calendrier se bloque partout, le ménage se planifie, le relevé du mois se complète. Automatiquement.</p>
              <Link href="/register" className="hp-link-arrow">Essayer gratuitement <span>→</span></Link>
            </div>
          </div>
          <div className="lp-cats">
            <div className="lp-cat">
              <div className="lp-cat-head hp-reveal">
                <span className="lp-cat-num">01</span>
                <h3 className="lp-cat-title">Remplir le calendrier</h3>
                <span className="lp-cat-rule" aria-hidden="true" />
                <p className="lp-cat-desc">Annonces, disponibilités et prix alignés sur toutes vos plateformes.</p>
              </div>
              <div className="lp-bento hp-reveal">
                {/* Calendrier unifié */}
                <article className="lp-big" style={{ animationDelay: "0s" }}>
                  <div className="lp-big-visual">
                    <div className="bv-cal">
                      {[
                        { n: "Villa Azur", bars: [{ l: 4, w: 38, c: "#FF5A5F" }, { l: 50, w: 30, c: PRIMARY }] },
                        { n: "Studio Nice", bars: [{ l: 16, w: 44, c: "#2F6FEB" }, { l: 68, w: 26, c: "#FF5A5F" }] },
                        { n: "Loft Antibes", bars: [{ l: 0, w: 26, c: PRIMARY }, { l: 34, w: 48, c: "#2F6FEB" }] },
                      ].map((r, ri) => (
                        <div key={r.n} className="bv-cal-row">
                          <span className="bv-cal-name">{r.n}</span>
                          <span className="bv-cal-track">
                            {r.bars.map((b, bi) => (
                              <span key={bi} className="bv-cal-bar" style={{ left: `${b.l}%`, width: `${b.w}%`, background: b.c, animationDelay: `${0.3 + ri * 0.15 + bi * 0.1}s` }} />
                            ))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="lp-big-head">
                    <span className="lp-big-icon"><CalendarDays size={17} strokeWidth={2} /></span>
                    <h4 className="lp-big-title">Calendrier unifié</h4>
                  </div>
                  <p className="lp-big-desc">Airbnb, Booking, Vrbo et vos réservations directes sur une seule frise. Une nuit vendue ici se bloque partout ailleurs.</p>
                </article>
                {/* Channel manager */}
                <BigCard icon={RefreshCw} title="Channel manager" delay={0.12} desc="Publiez une fois : prix, disponibilités et annonces se synchronisent sur toutes les plateformes.">
                  <div className="bv-sync">
                    <div className="bv-sync-src bv-pop" style={dl(0.5)}>
                      <span>Villa Azur</span>
                      <b>159 € / nuit</b>
                    </div>
                    <div className="bv-sync-lines">
                      {[{ n: "Airbnb", src: "/airbnb.svg", h: 13 }, { n: "Booking.com", src: "/booking.svg", h: 10 }, { n: "Vrbo", src: "/vrbo.svg", h: 14 }].map((c, i) => (
                        <div key={c.n} className="bv-sync-row">
                          <span className="bv-sync-wire" />
                          <span className="bv-sync-ch bv-pop" style={dl(0.8 + i * 0.25)}>
                            <img src={c.src} alt="" style={{ height: c.h, width: "auto", display: "block" }} />
                            <span className="bv-ok" style={dl(1.3 + i * 0.25)}><Tick size={9} /></span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </BigCard>
                {/* Prix intelligents */}
                <article className="lp-big" style={{ animationDelay: "0.24s" }}>
                  <div className="lp-big-visual">
                    <div className="bv-price">
                      <div className="bv-price-head">
                        <span>Prix de la nuit</span>
                        <span className="bv-price-chip">142 € → <b>159 €</b></span>
                      </div>
                      <svg viewBox="0 0 300 90" preserveAspectRatio="none" className="bv-spark" aria-hidden="true">
                        <defs>
                          <linearGradient id="bvFill" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor={PRIMARY} stopOpacity=".22" />
                            <stop offset="100%" stopColor={PRIMARY} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path className="bv-spark-fill" d="M0,70 C30,66 50,72 75,60 S120,40 150,48 S200,22 225,28 S270,10 300,8 L300,90 L0,90 Z" fill="url(#bvFill)" />
                        <path className="bv-spark-line" d="M0,70 C30,66 50,72 75,60 S120,40 150,48 S200,22 225,28 S270,10 300,8" fill="none" stroke={PRIMARY} strokeWidth="3" strokeLinecap="round" />
                        <circle className="bv-spark-dot" cx="300" cy="8" r="5" fill={GOLD} stroke="#fff" strokeWidth="2" />
                      </svg>
                      <div className="bv-price-days">{["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i}>{d}</span>)}</div>
                    </div>
                  </div>
                  <div className="lp-big-head">
                    <span className="lp-big-icon"><TrendingUp size={17} strokeWidth={2} /></span>
                    <h4 className="lp-big-title">Prix intelligents</h4>
                  </div>
                  <p className="lp-big-desc">Vos tarifs suivent la saison, la demande et les événements de la Côte d&apos;Azur, nuit après nuit.</p>
                </article>
              </div>
            </div>
            <div className="lp-cat">
              <div className="lp-cat-head hp-reveal">
                <span className="lp-cat-num">02</span>
                <h3 className="lp-cat-title">Accueillir sans courir</h3>
                <span className="lp-cat-rule" aria-hidden="true" />
                <p className="lp-cat-desc">Messages, ménages et équipe coordonnés autour de chaque séjour.</p>
              </div>
              <div className="lp-bento hp-reveal">
                {/* Messagerie */}
                <article className="lp-big" style={{ animationDelay: "0s" }}>
                  <div className="lp-big-visual">
                    <div className="bv-chat">
                      <div className="bv-msg bv-in" style={{ animationDelay: ".4s" }}>Bonjour ! À quelle heure peut-on arriver ?</div>
                      <div className="bv-msg bv-out" style={{ animationDelay: "1.1s" }}>Dès 15 h, les clés vous attendent dans la boîte sécurisée.</div>
                      <div className="bv-typing" style={{ animationDelay: "1.8s" }}><i /><i /><i /></div>
                    </div>
                  </div>
                  <div className="lp-big-head">
                    <span className="lp-big-icon"><MessageCircle size={17} strokeWidth={2} /></span>
                    <h4 className="lp-big-title">Messagerie 24/7</h4>
                  </div>
                  <p className="lp-big-desc">Toutes les conversations dans une seule boîte, et des réponses automatiques dans la langue du voyageur.</p>
                </article>
                {/* Ménage & entretien */}
                <BigCard icon={Wrench} title="Ménage & entretien" delay={0.12} desc="Chaque départ crée sa mission de ménage, assignée au bon prestataire avec sa checklist.">
                  <div className="bv-tasks">
                    <div className="bv-task-head"><b>Studio Nice · Départ</b><span className="bv-chip">Inès · 11:00</span></div>
                    {["Linge et serviettes changés", "Salle de bain désinfectée", "Photos envoyées"].map((t, i) => (
                      <div key={t} className="bv-task">
                        <span className="bv-box"><span className="bv-ok bv-ok-sq" style={dl(0.7 + i * 0.45)}><Tick size={9} /></span></span>
                        {t}
                      </div>
                    ))}
                    <div className="bv-prog"><i style={dl(0.6)} /></div>
                  </div>
                </BigCard>
                {/* Équipe */}
                <BigCard icon={Users} title="Équipe" delay={0.24} desc="Invitez vos collaborateurs, donnez à chacun le bon accès et suivez qui fait quoi.">
                  <div className="bv-team">
                    {[
                      { i: "VO", n: "Vous", r: "Admin", bg: INK, fg: GOLD, rbg: INK, rfg: GOLD },
                      { i: "IN", n: "Inès", r: "Ménage", bg: "#FBEEF2", fg: PRIMARY, rbg: "#FBEEF2", rfg: PRIMARY_DARK },
                      { i: "KA", n: "Karim", r: "Check-in", bg: "#FFF1D6", fg: "#9A6B1E", rbg: "#FFF1D6", rfg: "#9A6B1E" },
                    ].map((m, k) => (
                      <div key={m.n} className="bv-member bv-pop" style={dl(0.5 + k * 0.22)}>
                        <span className="bv-av" style={{ background: m.bg, color: m.fg }}>{m.i}</span>
                        <span className="bv-member-name">{m.n}</span>
                        <span className="bv-role" style={{ background: m.rbg, color: m.rfg }}>{m.r}</span>
                      </div>
                    ))}
                  </div>
                </BigCard>
              </div>
            </div>
            <div className="lp-cat">
              <div className="lp-cat-head hp-reveal">
                <span className="lp-cat-num">03</span>
                <h3 className="lp-cat-title">Garder la main sur les chiffres</h3>
                <span className="lp-cat-rule" aria-hidden="true" />
                <p className="lp-cat-desc">Revenus, statistiques et relevés propriétaires toujours à jour.</p>
              </div>
              <div className="lp-bento hp-reveal">
                {/* Assistant IA */}
                <BigCard icon={Bot} title="Assistant IA" soon={!AI_ASSISTANT_LIVE} delay={0} desc="Posez vos questions en français : revenus, réservations, prochaines arrivées. Il répond en secondes.">
                  <div className="bv-ai">
                    <div className="bv-ai-q bv-pop" style={dl(0.5)}>Quel logement rapporte le plus ce mois-ci ?</div>
                    <div className="bv-ai-a" style={dl(1.1)}>
                      <Sparkles size={15} color={PRIMARY} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>La <b>Villa Azur</b> : 3 420 € encaissés, <b>+18 %</b> par rapport au mois dernier.</span>
                    </div>
                    <div className="bv-ai-chips bv-pop" style={dl(2.2)}><span>Voir le détail</span><span>Comparer</span></div>
                  </div>
                </BigCard>
                {/* Statistiques */}
                <BigCard icon={BarChart3} title="Statistiques" delay={0.12} desc="Taux d'occupation, revenus et prix moyen par logement, mis à jour en temps réel.">
                  <div className="bv-stats">
                    <div className="bv-kpis">
                      <div className="bv-kpi bv-pop" style={dl(0.5)}>Occupation<b>87 %</b><em>+6 pts</em></div>
                      <div className="bv-kpi bv-pop" style={dl(0.7)}>Revenus<b>12,4 k€</b><em>+14 %</em></div>
                    </div>
                    <div className="bv-bars">
                      {[42, 55, 48, 68, 61, 80, 94].map((h, i) => <i key={i} style={{ height: `${h}%`, ...dl(0.6 + i * 0.09) }} />)}
                    </div>
                  </div>
                </BigCard>
                {/* Comptabilité */}
                <BigCard icon={Receipt} title="Comptabilité" delay={0.24} desc="Relevés propriétaires, commissions et factures générés automatiquement chaque mois.">
                  <div className="bv-doc">
                    <span className="bv-stamp" style={dl(2.1)}>PDF prêt ✓</span>
                    <div className="bv-doc-head">Relevé propriétaire <span>· Juillet</span></div>
                    {[["Revenus locatifs", "4 280 €"], ["Commission conciergerie", "− 856 €"], ["Ménages", "− 240 €"]].map(([l, v], i) => (
                      <div key={l} className="bv-line bv-pop" style={dl(0.5 + i * 0.2)}><span>{l}</span><span>{v}</span></div>
                    ))}
                    <div className="bv-line total bv-pop" style={dl(1.3)}><span>Net propriétaire</span><b>3 184 €</b></div>
                  </div>
                </BigCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMMENT ÇA MARCHE ── */}
      <section id="comment" className="lp-section hp-section-warm">
        <div style={wrap}>
          <div className="hp-reveal" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", textAlign: "center", marginBottom: 56 }}>
            <span className="hp-eyebrow lp-gold-tag">Mise en route</span>
            <h2 className="lp-h2" style={{ maxWidth: 680 }}>Prêt avant votre <span className="lp-mark">prochain check-in</span>.</h2>
            <p className="lp-lead" style={{ fontSize: 17, maxWidth: 560, margin: 0 }}>Connectez vos annonces, choisissez ce qui s&apos;automatise, puis suivez tout depuis un seul écran. Rien à installer.</p>
          </div>
          <FlowSteps />
          <div className="hp-reveal lp-flow-cta">
            <div className="lp-flow-cta-row">
              <Link href="/register" className="hp-btn hp-btn-primary hp-btn-lg">Créer mon espace gratuitement</Link>
              <a href="#tarifs" className="hp-link-arrow">Voir les tarifs <span>→</span></a>
            </div>
            <span>14 jours d&apos;essai · Sans carte bancaire · Sans engagement</span>
          </div>
        </div>
      </section>

      {/* ── TARIFS ── */}
      <section id="tarifs" className="lp-section hp-section-rose lp-pr-section">
        <div style={wrap}>
          <div className="hp-reveal" style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center", textAlign: "center", marginBottom: 64 }}>
            <span className="hp-eyebrow lp-gold-tag lp-tag-rose">Tarifs</span>
            <h2 className="lp-h2" style={{ maxWidth: 700 }}>Des tarifs <span className="lp-mark">simples</span>, sans surprise.</h2>
            <p className="lp-lead" style={{ fontSize: 17, maxWidth: 560, margin: 0 }}>Un abonnement mensuel clair, sans commission sur vos réservations.</p>
            <div className="lp-pr-assure">
              {[
                { icon: Clock, t: "14 jours d'essai gratuit" },
                { icon: CreditCard, t: "Sans carte bancaire" },
                { icon: Unlock, t: "Sans engagement" },
              ].map(({ icon: Icon, t }) => (
                <span key={t}><Icon size={15} strokeWidth={2.2} /> {t}</span>
              ))}
            </div>
          </div>

          <div className="lp-pricing lp-pr hp-reveal">
            {(["starter", "pro", "enterprise"] as const).map((id, i) => {
              const plan = PLANS[id];
              const featured = !!plan.highlight;
              const lim = plan.features.properties_limit;
              const team = plan.features.team_members_limit;
              const feats = PLAN_FEATURE_LISTS[id];
              const inherits = feats[0].startsWith("Tout ") ? feats[0].replace(/\s*:$/, "") : null;
              // La capacité (logements · membres) est déjà affichée en pastilles au-dessus.
              const items = (inherits ? feats.slice(1) : feats).filter((f) => !/^(Jusqu'à \d+ logements|Logements et équipe)/.test(f));
              return (
                <div key={id} className={`lp-pr-card lp-pr-${id}${featured ? " is-featured" : ""}`} style={dl(0.1 + i * 0.12)}>
                  {featured && <span className="lp-pr-glow" aria-hidden="true" />}
                  <div className="lp-pr-inner">
                    {featured && <span className="lp-pr-badge"><Sparkles size={13} /> Recommandé</span>}
                    <div className="lp-pr-head">
                      <span className="lp-pr-name">{plan.name}</span>
                    </div>
                    <div className="lp-pr-chips">
                      <span>{lim === -1 ? "Logements illimités" : `Jusqu'à ${lim} logements`}</span>
                      <span>{team === -1 ? "Équipe illimitée" : `${team} membres`}</span>
                    </div>
                    <div className="lp-pr-pricebox">
                      <div className="lp-pr-price">
                        <span className="lp-pr-amount">{plan.priceLabel ?? `${plan.price} €`}</span>
                        {!plan.priceLabel && <span className="lp-pr-unit">/ mois</span>}
                      </div>
                      <span className="lp-pr-price-note">{plan.priceLabel ? "Tarif construit selon la taille de votre parc" : "Sans commission sur vos réservations"}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <Link href={`/register?plan=${id}`} className={`hp-btn lp-pr-cta ${featured ? "hp-btn-gold lp-pr-cta-main" : id === "starter" ? "hp-btn-primary" : "hp-btn-secondary"}`} style={{ width: "100%" }}>
                        {featured ? "Démarrer l'essai gratuit" : id === "enterprise" ? "Contacter l'équipe" : "Essayer gratuitement"}
                        <ArrowRight size={16} strokeWidth={2.4} className="lp-pr-arrow" />
                      </Link>
                      <span className="lp-pr-micro">{id === "enterprise" ? "Une offre adaptée à votre parc" : "14 jours d'essai · sans carte bancaire"}</span>
                    </div>
                    <div className="lp-pr-list">
                      {inherits && <span className="lp-pr-inherit"><Layers size={14} strokeWidth={2.2} /> {inherits}&nbsp;:</span>}
                      {items.map((ft, k) => (
                        <div key={ft} className="lp-pr-item" style={dl(0.5 + i * 0.12 + k * 0.07)}>
                          <span className="lp-pr-check"><Check color={featured ? GOLD : PRIMARY} /></span>
                          <span>{ft}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── BANDEAU CTA ── */}
      <section className="lp-section lp-cta-section" style={{ background: "#fff" }}>
        <div className="hp-reveal-scale" style={{
          ...wrap, background: INK, borderRadius: 32, padding: "72px 48px", textAlign: "center",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 22, position: "relative", overflow: "hidden",
        }}>
          <div aria-hidden style={{ position: "absolute", bottom: -180, left: "50%", transform: "translateX(-50%)", width: 640, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(197,25,80,.45) 0%, transparent 70%)" }} />
          <h2 className="lp-h2" style={{ color: "#fff", position: "relative" }}>La prochaine saison se prépare maintenant.</h2>
          <p className="lp-lead" style={{ color: "rgba(255,255,255,.75)", position: "relative" }}>Connectez vos annonces en quelques minutes, Host Pro s&apos;occupe du reste. 14 jours d&apos;essai, sans carte bancaire, sans engagement.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", position: "relative" }}>
            <Link href="/register" className="hp-btn hp-btn-gold hp-btn-lg">Créer mon compte</Link>
            <Link href="/login" className="hp-btn hp-btn-lg" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)" }}>J&apos;ai déjà un compte</Link>
          </div>
        </div>
        <SoonLine />
      </section>

      {/* ── PIED DE PAGE ── */}
      <footer style={{ padding: "40px 48px 48px", borderTop: `1px solid ${LINE}` }}>
        <div className="lp-footer" style={{ ...wrap, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="hp-wordmark" style={{ fontSize: 20 }}>Host <span className="hp-wordmark-pro">Pro</span></span>
          </div>
          <div style={{ display: "flex", gap: 24, fontSize: 15, flexWrap: "wrap", justifyContent: "center" }}>
            <a href="#fonctionnalites" className="lp-nav-link">Fonctionnalités</a>
            <a href="#tarifs" className="lp-nav-link">Tarifs</a>
            <Link href="/privacy" className="lp-nav-link">Confidentialité</Link>
            <Link href="/cgu" className="lp-nav-link">CGU</Link>
          </div>
          <nav aria-label="Host Pro sur la Riviera" className="lp-seo-links" style={{ flexBasis: "100%", display: "flex", gap: "8px 20px", flexWrap: "wrap", justifyContent: "center", fontSize: 14, color: MUTED }}>
            <span style={{ fontWeight: 600, color: INK }}>Host Pro sur la Riviera :</span>
            <Link href="/logiciel-gestion-locative/nice" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Gestion locative Nice</Link>
            <Link href="/logiciel-gestion-locative/cannes" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Cannes</Link>
            <Link href="/logiciel-gestion-locative/antibes" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Antibes</Link>
            <Link href="/logiciel-gestion-locative/monaco" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Monaco</Link>
            <Link href="/logiciel-conciergerie-airbnb" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Logiciel conciergerie Airbnb</Link>
            <Link href="/guides" className="lp-nav-link" style={{ fontSize: 14, padding: 0 }}>Guides</Link>
          </nav>
          <span style={{ fontSize: 14, color: MUTED }}>© 2026 Host Pro — Tous droits réservés. Marque, textes, visuels et interface protégés&nbsp;: toute reproduction est interdite.</span>
        </div>
      </footer>
      <SupportBot />
    </div>
  );
}

/** « Bientôt disponible à Paris et Dubaï » — s'écrit à la plume quand la ligne entre à l'écran. */
function SoonLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setWriting(true); io.disconnect(); }
    }, { threshold: 0.8 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="lp-soon-wrap">
      <p ref={ref} className={`lp-soon ${scriptFont.className}${writing ? " is-writing" : ""}`} aria-label="Bientôt disponible à Paris et Dubaï">
        <span className="lp-soon-ink" aria-hidden="true">
          Bientôt disponible à <span className="hl">Paris</span> et <span className="hl">Dubaï</span>
        </span>
        <Feather className="lp-quill" size={30} strokeWidth={1.6} aria-hidden="true" />
      </p>
    </div>
  );
}
