"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PLANS } from "@/lib/plans";
import { CalendarDays, RefreshCw, TrendingUp, MessageCircle, Wrench, Users, Bot, BarChart3, Receipt, Globe } from "lucide-react";

/* ── Charte Host Pro — refonte 2026 (Figtree, boutons pilules, fonds clairs) ── */
const PRIMARY = "#C51950";
const PRIMARY_DARK = "#96123B";
const BURGUNDY = "#5C0A22";
const GOLD = "#F0CA6C";
const INK = "#2A0E1B";
const MUTED = "#7A4C5E";
const LINE = "#EFE3E6";

const FEATURES = [
  { icon: CalendarDays, t: "Calendrier unifié", d: "Tous vos canaux, une seule vue." },
  { icon: RefreshCw, t: "Channel manager", d: "Publiez une fois, synchronisé partout." },
  { icon: TrendingUp, t: "Prix intelligents", d: "Ajustés chaque nuit selon la demande." },
  { icon: MessageCircle, t: "Messagerie 24/7", d: "Réponses instantanées, toutes langues." },
  { icon: Wrench, t: "Ménage & entretien", d: "Missions assignées automatiquement." },
  { icon: Users, t: "Équipe", d: "Rôles, accès et suivi d'activité." },
  { icon: Bot, t: "Assistant IA", d: "Un co-pilote pour vos questions." },
  { icon: BarChart3, t: "Statistiques", d: "Occupation et revenus en direct." },
  { icon: Receipt, t: "Comptabilité", d: "Relevés propriétaires en un clic." },
];

const STEPS = [
  { t: "Connectez vos annonces", d: "Importez vos biens Airbnb, Booking ou Vrbo en quelques minutes." },
  { t: "Automatisez le quotidien", d: "Messages, ménages et prix se gèrent tout seuls, selon vos règles." },
  { t: "Pilotez d'un coup d'œil", d: "Revenus, occupation et équipe réunis dans un seul tableau de bord." },
];

// Canaux réellement pris en charge (Airbnb, Booking.com, Vrbo/Abritel via iCal, site direct)
const CHANNELS = [
  { name: "Airbnb", src: "/airbnb.svg", h: 26 },
  { name: "Booking.com", src: "/booking.svg", h: 20 },
  { name: "Vrbo", src: "/vrbo.svg", h: 28 },
];

// Fonctionnalités affichées par plan (issues de la vraie grille de features — lib/plans.ts)
const PLAN_FEATURE_LISTS: Record<string, string[]> = {
  starter: ["Calendrier unifié", "Channel manager (2 canaux)", "Messagerie voyageurs", "Automatisation de base", "Support par e-mail"],
  pro: ["Tout Starter, plus :", "Channel manager illimité", "Tarification dynamique IA", "Assistant IA & analytics avancées", "Comptabilité intégrée", "Support prioritaire"],
  enterprise: ["Tout Pro, plus :", "Comptabilité & relevés propriétaires", "Multi-utilisateurs & rôles avancés", "API & intégrations sur mesure", "Marque blanche"],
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
function ProductPreview() {
  const rows = [
    { name: "Villa Les Pins", bars: [{ l: 4, w: 34, c: "#FF5A5F" }, { l: 46, w: 26, c: PRIMARY }] },
    { name: "Studio Vieux-Nice", bars: [{ l: 14, w: 40, c: "#2F6FEB" }, { l: 62, w: 30, c: "#FF5A5F" }] },
    { name: "T2 Promenade", bars: [{ l: 0, w: 22, c: PRIMARY }, { l: 30, w: 44, c: "#2F6FEB" }] },
    { name: "Loft Antibes", bars: [{ l: 22, w: 52, c: "#FF5A5F" }] },
  ];
  return (
    <div className="hp-float" style={{
      background: "#fff", border: `1px solid ${LINE}`, borderRadius: 24, padding: 22,
      boxShadow: "0 40px 80px -40px rgba(92,10,34,.35)", width: "100%", maxWidth: 520,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 13, color: MUTED }}>Cette semaine</div>
          <div style={{ fontSize: 22, fontWeight: 600, color: INK, letterSpacing: "-0.01em" }}>Calendrier</div>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: PRIMARY_DARK, background: "#FBEEF2", padding: "6px 12px", borderRadius: 999 }}>
          4 biens synchronisés
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", marginLeft: 120, marginBottom: 8, fontSize: 11, color: "#B79AA4" }}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((r) => (
          <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 108, fontSize: 13, fontWeight: 500, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</span>
            <div style={{ position: "relative", flex: 1, height: 26, background: "#FBF6F7", borderRadius: 8 }}>
              {r.bars.map((b, i) => (
                <span key={i} style={{ position: "absolute", top: 4, bottom: 4, left: `${b.l}%`, width: `${b.w}%`, background: b.c, borderRadius: 6, opacity: .9 }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 20 }}>
        {[{ k: "Occupation", v: "86 %" }, { k: "Revenus", v: "4 820 €" }, { k: "Messages", v: "0 en attente" }].map((s) => (
          <div key={s.k} style={{ background: "#FFF8F3", borderRadius: 14, padding: "10px 12px" }}>
            <div style={{ fontSize: 11, color: MUTED }}>{s.k}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: INK }}>{s.v}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, fontSize: 11, color: "#B79AA4", textAlign: "right" }}>Aperçu illustratif</div>
    </div>
  );
}

export default function LandingPage() {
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
        .lp-h1 { margin: 0; font-size: clamp(40px, 5.6vw, 68px); font-weight: 600; line-height: 1.04; letter-spacing: -0.03em; color: ${INK}; }
        .lp-h2 { margin: 0; font-size: clamp(30px, 3.6vw, 44px); font-weight: 600; line-height: 1.1; letter-spacing: -0.025em; color: ${INK}; }
        .lp-lead { margin: 0; font-size: 19px; line-height: 1.5; color: ${MUTED}; }
        .lp-hero-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 56px; align-items: center; }
        .lp-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 1040px; margin: 0 auto; }
        .lp-feat { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border-radius: 18px; background: #FFF8F3; border: 1px solid transparent; transition: background-color .26s ease, border-color .26s ease, transform .26s ease; }
        .lp-feat:hover { background: #fff; border-color: ${LINE}; transform: translateY(-2px); }
        .lp-feat-icon { width: 42px; height: 42px; flex-shrink: 0; border-radius: 12px; background: #FBEEF2; color: ${PRIMARY}; display: flex; align-items: center; justify-content: center; transition: background-color .26s ease, color .26s ease; }
        .lp-feat:hover .lp-feat-icon { background: ${PRIMARY}; color: #fff; }
        .lp-feat-title { font-size: 16px; font-weight: 600; color: ${INK}; letter-spacing: -0.01em; }
        .lp-feat-desc { font-size: 14px; color: ${MUTED}; margin-top: 2px; }
        .lp-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .lp-pricing { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; align-items: stretch; }
        .lp-section { padding: 104px 48px; }
        .lp-mark { color: ${PRIMARY}; position: relative; white-space: nowrap; }
        .lp-mark::after { content: ""; position: absolute; left: 0; right: 0; bottom: .06em; height: .14em; background: ${GOLD}; border-radius: 4px; z-index: -1; opacity: .85; transform-origin: left; animation: lpUnderline .9s cubic-bezier(.22,.61,.36,1) .5s both; }
        @keyframes lpUnderline { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .lp-chip { display: inline-flex; align-items: center; padding: 10px 18px; border-radius: 999px; background: #fff; border: 1px solid ${LINE}; font-size: 15px; font-weight: 500; color: ${INK}; }
        .lp-logo-chip { height: 52px; padding: 0 22px; transition: transform .26s ease, box-shadow .26s ease; }
        .lp-logo-chip:hover { transform: translateY(-2px); box-shadow: 0 10px 24px -14px rgba(92,10,34,.3); }
        .lp-step-num { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: ${INK}; color: ${GOLD}; font-weight: 600; font-size: 17px; }
        @media (max-width: 960px) {
          .lp-hero-grid { grid-template-columns: 1fr; gap: 48px; }
          .lp-steps, .lp-pricing { grid-template-columns: 1fr; }
          .lp-features { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .lp-section { padding: 72px 20px; }
          .lp-nav { padding: 12px 18px !important; }
          .lp-nav-links, .lp-nav-login { display: none !important; }
          .lp-footer { flex-direction: column; text-align: center; }
          .lp-features { grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .lp-feat { flex-direction: column; text-align: center; gap: 8px; padding: 14px 6px; }
          .lp-feat-icon { width: 38px; height: 38px; }
          .lp-feat-title { font-size: 13px; line-height: 1.25; }
          .lp-feat-desc { display: none; }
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
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
          <Link href="/login" className="hp-btn hp-btn-ghost hp-btn-sm lp-nav-login">Connexion</Link>
          <Link href="/register" className="hp-btn hp-btn-primary hp-btn-sm">Essai gratuit</Link>
        </div>
      </header>

      {/* ── HÉRO ── */}
      <section className="lp-section hp-section-warm" style={{ paddingTop: 156, paddingBottom: 96, position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -160, right: -120, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(240,202,108,.28) 0%, transparent 70%)" }} />
        <div className="lp-hero-grid" style={{ ...wrap, position: "relative" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
            <span className="hp-eyebrow hero-sub">Logiciel de gestion locative</span>
            <h1 className="lp-h1 hero-title" style={{ isolation: "isolate" }}>
              Vos locations courte durée, <span className="lp-mark">simplement</span> pilotées.
            </h1>
            <p className="lp-lead hero-sub" style={{ maxWidth: 520 }}>
              Calendrier, messages, ménages et prix réunis au même endroit. Moins de tâches répétitives, plus de temps pour vos voyageurs.
            </p>
            <div className="hero-cta" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/register" className="hp-btn hp-btn-primary hp-btn-lg">Démarrer gratuitement</Link>
              <a href="#tarifs" className="hp-btn hp-btn-secondary hp-btn-lg">Voir les tarifs</a>
            </div>
            <p className="hero-note" style={{ margin: 0, fontSize: 14, color: MUTED }}>14 jours d&apos;essai · Sans carte bancaire · Sans engagement</p>
          </div>
          <div className="hero-partners" style={{ display: "flex", justifyContent: "center" }}>
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* ── CANAUX ── */}
      <section style={{ padding: "40px 48px", borderBottom: `1px solid ${LINE}` }}>
        <div className="hp-reveal" style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
          <span style={{ fontSize: 15, color: MUTED, marginRight: 6 }}>Synchronisé avec</span>
          {CHANNELS.map((c) => (
            <span key={c.name} className="lp-chip lp-logo-chip">
              <img src={c.src} alt={c.name} height={c.h} style={{ height: c.h, width: "auto", display: "block" }} />
            </span>
          ))}
          <span className="lp-chip lp-logo-chip" style={{ gap: 8 }}>
            <Globe size={18} color={PRIMARY} strokeWidth={2} />
            <span style={{ fontWeight: 600 }}>Site direct</span>
          </span>
        </div>
      </section>

      {/* ── FONCTIONNALITÉS ── */}
      <section id="fonctionnalites" className="lp-section hp-section-white">
        <div style={wrap}>
          <div className="hp-reveal" style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center", textAlign: "center", marginBottom: 44 }}>
            <span className="hp-eyebrow">Tout dans une plateforme</span>
            <h2 className="lp-h2" style={{ maxWidth: 620 }}>9 outils, une seule application</h2>
          </div>
          <div className="lp-features hp-reveal">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.t} className="lp-feat">
                  <span className="lp-feat-icon"><Icon size={20} strokeWidth={2} /></span>
                  <div style={{ minWidth: 0 }}>
                    <div className="lp-feat-title">{f.t}</div>
                    <div className="lp-feat-desc">{f.d}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── COMMENT ÇA MARCHE ── */}
      <section id="comment" className="lp-section hp-section-warm">
        <div style={wrap}>
          <div className="hp-reveal" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", textAlign: "center", marginBottom: 56 }}>
            <span className="hp-eyebrow">Comment ça marche</span>
            <h2 className="lp-h2" style={{ maxWidth: 640 }}>Opérationnel en trois étapes</h2>
          </div>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <div key={s.t} className={`hp-reveal s${i}`} style={{ display: "flex", flexDirection: "column", gap: 14, padding: "8px 4px" }}>
                <span className="lp-step-num">{i + 1}</span>
                <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.01em" }}>{s.t}</div>
                <div style={{ fontSize: 16, lineHeight: 1.55, color: MUTED }}>{s.d}</div>
              </div>
            ))}
          </div>
          <div className="hp-reveal" style={{ textAlign: "center", marginTop: 48 }}>
            <Link href="/register" className="hp-link-arrow">Créer mon espace <span>→</span></Link>
          </div>
        </div>
      </section>

      {/* ── TARIFS ── */}
      <section id="tarifs" className="lp-section hp-section-rose">
        <div style={wrap}>
          <div className="hp-reveal" style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", textAlign: "center", marginBottom: 56 }}>
            <span className="hp-eyebrow">Tarifs</span>
            <h2 className="lp-h2" style={{ maxWidth: 640 }}>Un plan pour chaque étape de votre croissance</h2>
            <p className="lp-lead" style={{ fontSize: 17 }}>Sans engagement · 14 jours d&apos;essai gratuit · Annulation à tout moment</p>
          </div>
          <div className="lp-pricing">
            {(["starter", "pro", "enterprise"] as const).map((id, i) => {
              const plan = PLANS[id];
              const featured = !!plan.highlight;
              return (
                <div key={id} className={`hp-tile hp-reveal s${i}`} style={{
                  position: "relative", padding: "36px 30px", display: "flex", flexDirection: "column", gap: 22,
                  background: featured ? INK : "#fff", color: featured ? "#fff" : INK,
                  borderColor: featured ? INK : LINE,
                }}>
                  {featured && (
                    <span style={{ position: "absolute", top: 20, right: 20, background: GOLD, color: BURGUNDY, fontSize: 12, fontWeight: 600, padding: "6px 12px", borderRadius: 999 }}>
                      Le plus choisi
                    </span>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 18, fontWeight: 600 }}>{plan.name}</span>
                    <span style={{ fontSize: 15, lineHeight: 1.45, color: featured ? "rgba(255,255,255,.7)" : MUTED }}>{plan.description}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>
                      {plan.priceLabel ?? `${plan.price} €`}
                    </span>
                    {!plan.priceLabel && (
                      <span style={{ fontSize: 15, color: featured ? "rgba(255,255,255,.7)" : MUTED }}>/ bien / mois</span>
                    )}
                  </div>
                  <Link href={`/register?plan=${id}`} className={`hp-btn ${featured ? "hp-btn-gold" : "hp-btn-secondary"}`} style={{ width: "100%" }}>
                    {featured ? "Démarrer l'essai gratuit" : id === "enterprise" ? "Contacter l'équipe" : "Commencer"}
                  </Link>
                  <div style={{ height: 1, background: featured ? "rgba(255,255,255,.14)" : LINE }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                    {PLAN_FEATURE_LISTS[id].map((ft) => (
                      <div key={ft} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <span style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, marginTop: 1, background: featured ? "rgba(240,202,108,.18)" : "#FBEEF2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Check color={featured ? GOLD : PRIMARY} />
                        </span>
                        <span style={{ fontSize: 15, lineHeight: 1.4, color: featured ? "rgba(255,255,255,.9)" : "#43222F" }}>{ft}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p style={{ margin: "40px 0 0", textAlign: "center", fontSize: 16, color: MUTED }}>
            Plus de 50 biens ?{" "}
            <a href="mailto:contact@hostpro.fr" className="hp-link-arrow">Parlons de votre plan sur mesure <span>→</span></a>
          </p>
        </div>
      </section>

      {/* ── BANDEAU CTA ── */}
      <section className="lp-section" style={{ background: "#fff" }}>
        <div className="hp-reveal-scale" style={{
          ...wrap, background: INK, borderRadius: 32, padding: "72px 48px", textAlign: "center",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 22, position: "relative", overflow: "hidden",
        }}>
          <div aria-hidden style={{ position: "absolute", bottom: -180, left: "50%", transform: "translateX(-50%)", width: 640, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(197,25,80,.45) 0%, transparent 70%)" }} />
          <h2 className="lp-h2" style={{ color: "#fff", position: "relative" }}>Prêt à gérer comme un pro ?</h2>
          <p className="lp-lead" style={{ color: "rgba(255,255,255,.75)", position: "relative" }}>14 jours d&apos;essai gratuit. Sans carte bancaire.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", position: "relative" }}>
            <Link href="/register" className="hp-btn hp-btn-gold hp-btn-lg">Créer mon compte</Link>
            <Link href="/login" className="hp-btn hp-btn-lg" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)" }}>J&apos;ai déjà un compte</Link>
          </div>
        </div>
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
            <Link href="/privacy" className="lp-nav-link">CGU</Link>
          </div>
          <span style={{ fontSize: 14, color: MUTED }}>© 2026 Host Pro — Tous droits réservés</span>
        </div>
      </footer>
    </div>
  );
}
