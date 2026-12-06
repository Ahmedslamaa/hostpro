"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDateShort, sourceLabel } from "@/lib/utils";
import { Home, Calendar, Plus, Sparkles, Zap, BarChart2, AlertTriangle } from "lucide-react";

/* ── Design tokens (Host Pro Frontend — écran Dashboard) ── */
const INK = "#2A0E1B";
const INK_SOFT = "#8A6B76";
const INK_FAINT = "#B79AA4";
const ROSE = "#C51950";
const ROSE_LIGHT = "#E8265E";
const GOLD = "#F0CA6C";
const GOLD_DEEP = "#BE8A2F";
const PAPER = "#F5EAEC";
const CARD_BORDER = "#F0E2E5";
const CARD_SHADOW = "0 6px 24px rgba(92,10,34,.06)";

interface KPIs {
  occupancy_rate: number;
  total_revenue: number;
  adr: number;
  revpar: number;
  total_reservations: number;
  active_properties: number;
  period: string;
}

const SOURCE_BADGE: Record<string, { bg: string; color: string }> = {
  airbnb:  { bg: "rgba(255,90,95,0.12)", color: "#E8265E" },
  booking: { bg: "rgba(47,111,235,0.12)", color: "#2F6FEB" },
  manual:  { bg: "rgba(197,25,80,0.1)",  color: ROSE },
  direct:  { bg: "rgba(197,25,80,0.1)",  color: ROSE },
  abritel: { bg: "rgba(232,160,19,0.12)", color: "#E8A013" },
};

const ONBOARDING_STEPS = [
  { id: "property", label: "Ajouter une propriété", desc: "Créez votre premier bien locatif", href: "/properties", icon: Home },
  { id: "platform", label: "Connecter une plateforme", desc: "Synchronisez Airbnb, Booking.com…", href: "/settings", icon: Calendar },
  { id: "pricing", label: "Activer la tarification IA", desc: "Optimisez vos prix automatiquement", href: "/pricing", icon: Sparkles },
  { id: "automation", label: "Configurer l'automatisation", desc: "Check-in, ménage, messages auto", href: "/automation", icon: Zap },
];

function EmptyDashboard() {
  const router = useRouter();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", padding: "0 24px", textAlign: "center" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 560px) {
          .onboarding-steps-grid { grid-template-columns: 1fr !important; }
        }
      ` }} />
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: ROSE, marginBottom: 12 }}>Bienvenue sur Host Pro</div>
      <h2 style={{ fontWeight: 700, fontSize: "clamp(28px,7vw,40px)", margin: "0 0 12px", lineHeight: 1.1, color: INK }}>
        Commençons par votre premier logement.
      </h2>
      <p style={{ color: INK_SOFT, maxWidth: 440, fontSize: 16, marginBottom: 36, lineHeight: 1.5 }}>
        Votre tableau de bord sera prêt dès que vous aurez ajouté une propriété.
      </p>

      <div className="onboarding-steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14, width: "100%", maxWidth: 560, marginBottom: 28 }}>
        {ONBOARDING_STEPS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => router.push(s.href)}
            className="hp-stat-card"
            style={{
              display: "flex", alignItems: "flex-start", gap: 14,
              background: "white", border: `1px solid ${CARD_BORDER}`,
              borderRadius: 16, padding: 18, cursor: "pointer",
              fontFamily: "inherit", textAlign: "left",
            }}
          >
            <div style={{ width: 40, height: 40, background: "rgba(197,25,80,0.08)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <s.icon size={18} color={ROSE} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: INK_SOFT, marginBottom: 2 }}>0{i + 1}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: INK, marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: INK_SOFT }}>{s.desc}</div>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={() => router.push("/properties")}
        className="hp-btn hp-btn-primary"
      >
        <Plus size={16} /> Ajouter ma première propriété
      </button>
    </div>
  );
}

function DashKPI({ label, value, sub, subColor }: {
  label: string; value: string | number; sub: string; subColor: string;
}) {
  return (
    <div className="hp-stat-card" style={{ background: "#fff", borderRadius: 20, padding: "22px 24px", boxShadow: CARD_SHADOW, display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 500, color: INK_SOFT }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: GOLD }} />{label}
      </span>
      <span style={{ fontSize: 34, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{value}</span>
      <span style={{ alignSelf: "flex-start", fontSize: 12.5, fontWeight: 600, color: subColor, background: subColor === INK_SOFT ? "#F7EEF0" : "rgba(31,138,91,.08)", padding: "4px 10px", borderRadius: 999 }}>{sub}</span>
    </div>
  );
}

function DashCard({ title, sub, action, children }: {
  title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="hp-stat-card" style={{ background: "#fff", borderRadius: 20, padding: 26, boxShadow: CARD_SHADOW }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: INK, letterSpacing: "-0.015em" }}>{title}</div>
          {sub && <div style={{ fontSize: 13, color: INK_SOFT, marginTop: 2 }}>{sub}</div>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function DashboardContent() {
  const router = useRouter();
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [revenue, setRevenue] = useState<any[]>([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [k, u, a, r] = await Promise.all([
          fetch(`/api/v1/dashboard/kpis?period=${period}`).then(res => res.json()).catch(() => null),
          fetch("/api/v1/dashboard/upcoming?days=14").then(res => res.json()).catch(() => []),
          fetch("/api/v1/dashboard/alerts").then(res => res.json()).catch(() => []),
          fetch("/api/v1/dashboard/revenue?months=6").then(res => res.json()).catch(() => []),
        ]);
        setKpis(k as KPIs);
        setUpcoming(Array.isArray(u) ? u : []);
        setAlerts(Array.isArray(a) ? a : []);
        setRevenue(Array.isArray(r) ? r : []);
      } catch {
        setKpis(null); setUpcoming([]); setAlerts([]); setRevenue([]);
      }
      setLoading(false);
    };
    load();
  }, [period]);

  if (!loading && kpis && kpis.active_properties === 0) {
    return <EmptyDashboard />;
  }

  const PERIOD_LABELS: Record<string, string> = { month: "Ce mois", quarter: "Trimestre", year: "Cette année" };

  const occ = kpis?.occupancy_rate ?? 0;
  const rev = (kpis as any)?.total_revenue ?? (kpis as any)?.revenue ?? 0;
  const adr = (kpis as any)?.adr ?? (kpis as any)?.avg_price_per_night ?? 0;
  const totalRes = kpis?.total_reservations ?? 0;
  const activeProps = kpis?.active_properties ?? 0;
  const maxRevenue = Math.max(1, ...revenue.map((r) => r.revenue ?? 0));

  return (
    <div className="dash-root" style={{ padding: "32px 36px", display: "flex", flexDirection: "column", gap: 26, fontFamily: "var(--font-body)" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 860px) {
          .dash-root { padding: 18px !important; }
          .dash-kpi-grid { grid-template-columns: 1fr 1fr !important; }
          .dash-two-col { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .dash-kpi-grid { grid-template-columns: 1fr !important; }
        }
      ` }} />
      {/* ── Greeting + period ── */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Bonjour</div>
          <div style={{ fontSize: 15, color: INK_SOFT, marginTop: 6 }}>
            {activeProps > 0
              ? `${activeProps} logement${activeProps > 1 ? "s" : ""} actif${activeProps > 1 ? "s" : ""} · voici l'essentiel de votre activité`
              : "Voici l'essentiel de votre activité"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 2, background: "#fff", borderRadius: 999, padding: 4, border: "1px solid #EFE3E6" }}>
          {(["month", "quarter", "year"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: "8px 16px", borderRadius: 999, fontSize: 13, fontWeight: 600, transition: "background-color .26s ease, color .26s ease",
                border: "none", cursor: "pointer", fontFamily: "inherit",
                background: period === p ? ROSE : "transparent",
                color: period === p ? "#fff" : INK_SOFT,
              }}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Alerts ── */}
      {alerts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {alerts.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "12px 16px", borderRadius: 12, fontSize: 14,
              background: a.severity === "critical" ? "rgba(232,38,94,0.07)" : "rgba(240,202,108,0.15)",
              border: `1px solid ${a.severity === "critical" ? "rgba(232,38,94,0.25)" : "rgba(240,202,108,0.4)"}`,
              color: a.severity === "critical" ? ROSE_LIGHT : GOLD_DEEP,
            }}>
              <AlertTriangle size={15} />
              <span><strong>{a.property_name}</strong> — {a.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── KPI Row ── */}
      {loading ? (
        <div className="dash-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ background: "white", borderRadius: 18, height: 110, boxShadow: CARD_SHADOW, opacity: 0.5 }} />
          ))}
        </div>
      ) : (
        <div className="dash-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          <DashKPI label="Occupation" value={`${occ}%`} sub="30 derniers jours" subColor="#1F8A5B" />
          <DashKPI label="Revenus" value={formatCurrency(rev)} sub={PERIOD_LABELS[period]} subColor="#1F8A5B" />
          <DashKPI label="Prix moyen / nuit" value={formatCurrency(adr)} sub="ADR" subColor={INK_SOFT} />
          <DashKPI label="Réservations" value={totalRes} sub={`${activeProps} bien${activeProps > 1 ? "s" : ""} actif${activeProps > 1 ? "s" : ""}`} subColor="#1F8A5B" />
        </div>
      )}

      {/* ── Main two-col ── */}
      <div className="dash-two-col" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Revenue chart */}
          <DashCard
            title="Évolution des revenus"
            action={
              <span style={{ fontSize: 14, fontWeight: 600, color: ROSE, background: "#FBEEF2", padding: "7px 14px", borderRadius: 999 }}>
                6 derniers mois
              </span>
            }
          >
            {loading ? (
              <div style={{ height: 210, background: PAPER, borderRadius: 12 }} />
            ) : revenue.length > 0 ? (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 20, height: 210, paddingTop: 10 }}>
                {revenue.map((r, i) => {
                  const pct = Math.max(4, (r.revenue / maxRevenue) * 100);
                  const isLast = i === revenue.length - 1;
                  return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, height: "100%", justifyContent: "flex-end" }}>
                      <div style={{
                        width: "100%", height: `${pct}%`, borderRadius: 10,
                        background: isLast ? ROSE : "#F6DCE4",
                        transition: "background-color .26s ease",
                      }} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: INK_SOFT }}>{r.month}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 120, color: INK_SOFT, fontSize: 14 }}>
                Aucune donnée disponible
              </div>
            )}
          </DashCard>

          {/* Upcoming arrivals */}
          <DashCard
            title="Arrivées à venir"
            sub="14 prochains jours"
            action={
              <button onClick={() => router.push("/reservations")} style={{ background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600, color: ROSE }}>
                Tout voir →
              </button>
            }
          >
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[...Array(4)].map((_, i) => <div key={i} style={{ height: 52, background: PAPER, borderRadius: 10 }} />)}
              </div>
            ) : upcoming.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 100, color: INK_SOFT, gap: 8 }}>
                <Calendar size={28} color={CARD_BORDER} />
                <p style={{ fontSize: 13, margin: 0 }}>Aucune arrivée prévue</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1.4fr 1fr 1fr", gap: 14, padding: "0 6px 14px", borderBottom: `1px solid ${CARD_BORDER}` }}>
                  {["Voyageur", "Bien", "Canal", "Dates"].map((h) => (
                    <span key={h} style={{ fontSize: 13, fontWeight: 600, color: INK_FAINT, textTransform: "uppercase", letterSpacing: "0.03em" }}>{h}</span>
                  ))}
                </div>
                {upcoming.slice(0, 5).map((r, i) => {
                  const src = SOURCE_BADGE[r.source] || { bg: "rgba(0,0,0,0.06)", color: INK_SOFT };
                  return (
                    <div key={r.reservation_id || i} style={{
                      display: "grid", gridTemplateColumns: "1.6fr 1.4fr 1fr 1fr", gap: 14,
                      padding: "14px 6px", alignItems: "center",
                      borderBottom: i < Math.min(upcoming.length, 5) - 1 ? "1px solid #F7EDEF" : "none",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                          background: "linear-gradient(135deg,#F0CA6C,#BE8A2F)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 700, fontSize: 13, color: "#5C0A22",
                        }}>{(r.guest_name || "G")[0].toUpperCase()}</div>
                        <span style={{ fontSize: 14, fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r.guest_name || "Voyageur"}
                        </span>
                      </div>
                      <span style={{ fontSize: 14, color: "#43222F", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.property_name}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color: src.color, background: src.bg, padding: "4px 10px", borderRadius: 999, justifySelf: "start" }}>
                        {sourceLabel(r.source)}
                      </span>
                      <span style={{ fontSize: 13, color: "#43222F" }}>
                        {formatDateShort(r.check_in)} → {formatDateShort(r.check_out)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </DashCard>
        </div>

        {/* Right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* AI Co-pilot card */}
          <div className="hp-aurora-bg" style={{
            background: "radial-gradient(700px 700px at 50% 0%, #96123B 0%, #6E0E2C 60%, #5C0A22 100%)",
            borderRadius: 20, padding: 20, color: "#fff", boxShadow: "0 26px 70px rgba(92,10,34,.25)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 8, background: GOLD, color: "#5C0A22",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800,
                }}>✦</div>
                <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", color: GOLD, textTransform: "uppercase" }}>Co-pilote IA</span>
              </div>
              <button
                onClick={() => router.push("/assistant")}
                style={{
                  background: "rgba(240,202,108,.15)", color: GOLD,
                  border: "1px solid rgba(240,202,108,.3)", borderRadius: 8,
                  padding: "5px 11px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                }}
              >Ouvrir →</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { t: "Réapprovisionner gel douche", d: "Rupture probable mercredi. Panier prêt.", cta: "Valider" },
                { t: "Augmenter prix du week-end", d: "Demande +27%. Marge sûre.", cta: "Appliquer" },
                { t: "Message d'arrivée à préparer", d: "Ton chaleureux, mention services.", cta: "Rédiger" },
              ].map((ins) => (
                <div key={ins.t} className="hp-glass" style={{
                  borderRadius: 14, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8,
                  borderColor: "rgba(240,202,108,.2)",
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{ins.t}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,.65)" }}>{ins.d}</div>
                  </div>
                  <button style={{
                    alignSelf: "flex-start", background: GOLD, color: "#5C0A22",
                    border: "none", borderRadius: 8, padding: "6px 12px",
                    fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                  }}>{ins.cta}</button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <DashCard title="Actions rapides" sub="Raccourcis vers vos outils">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { label: "Réservations", href: "/reservations", icon: Calendar },
                { label: "Propriétés", href: "/properties", icon: Home },
                { label: "Analytics", href: "/analytics", icon: BarChart2 },
                { label: "Assistant IA", href: "/assistant", icon: Sparkles },
              ].map((a) => (
                <button
                  key={a.href}
                  onClick={() => router.push(a.href)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "11px 14px", background: PAPER,
                    border: "none", borderRadius: 999, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 13, fontWeight: 600, color: INK,
                  }}
                >
                  <a.icon size={14} color={ROSE} />
                  {a.label}
                </button>
              ))}
            </div>
          </DashCard>

          {/* Properties count */}
          {!loading && (
            <DashCard title="Mes logements" sub={`${activeProps} actif${activeProps > 1 ? "s" : ""}`} action={
              <button onClick={() => router.push("/properties")} style={{ background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600, color: ROSE }}>
                Tout voir →
              </button>
            }>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, padding: "8px 0" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 40, color: INK }}>{activeProps}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: INK_SOFT, textTransform: "uppercase" }}>Logements</div>
                </div>
                <div style={{ width: 1, height: 48, background: CARD_BORDER }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 40, color: ROSE }}>{occ}%</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: INK_SOFT, textTransform: "uppercase" }}>Occupation</div>
                </div>
              </div>
            </DashCard>
          )}
        </div>
      </div>
    </div>
  );
}
