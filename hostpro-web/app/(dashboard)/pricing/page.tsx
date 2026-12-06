"use client";
import { useEffect, useState } from "react";
import { TrendingUp, Zap, Calendar, Info, Loader2, AlertCircle } from "lucide-react";

interface ForecastDay {
  date: string;
  weekdayLabel: string;
  finalPrice: number | null;
  rawPrice?: number;
  weekdayMultiplier?: number;
  seasonMultiplier?: number;
  seasonLabel?: string | null;
  clampedMin?: boolean;
  clampedMax?: boolean;
}

interface PricingProperty {
  propertyId: string;
  name: string;
  city: string | null;
  basePrice: number;
  hasBasePrice: boolean;
  currentPrice: number;
  suggestedPrice: number | null;
  suggestionDetail: ForecastDay | null;
  forecast: ForecastDay[];
}

const INK = "#2A0E1B";
const INK_SOFT = "#8A6B76";
const ROSE = "#C51950";
const PAPER = "#F5EAEC";

export default function PricingPage() {
  const [properties, setProperties] = useState<PricingProperty[]>([]);
  const [disclaimer, setDisclaimer] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PricingProperty | null>(null);
  const [applying, setApplying] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetch("/api/v1/pricing")
      .then(async (r) => {
        if (r.status === 403) throw new Error("La tarification dynamique n'est pas incluse dans votre offre actuelle.");
        if (!r.ok) throw new Error("Impossible de charger les données de tarification.");
        return r.json();
      })
      .then((data) => {
        setProperties(data.properties ?? []);
        setDisclaimer(data.disclaimer ?? "");
        setSelected(data.properties?.[0] ?? null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const applyPrice = async (propertyId: string, price: number) => {
    setApplying(propertyId);
    try {
      const res = await fetch(`/api/v1/pricing/${propertyId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price }),
      });
      if (!res.ok) throw new Error();
      load();
    } catch {
      setError("Échec de l'application du prix. Réessayez.");
    } finally {
      setApplying(null);
    }
  };

  const withBase = properties.filter((p) => p.hasBasePrice);
  const avgCurrent = withBase.length ? withBase.reduce((s, p) => s + p.currentPrice, 0) / withBase.length : 0;
  const avgSuggested = withBase.length ? withBase.reduce((s, p) => s + (p.suggestedPrice ?? 0), 0) / withBase.length : 0;
  const opportunities = withBase.filter((p) => p.suggestedPrice != null && Math.abs(p.suggestedPrice - p.currentPrice) / p.currentPrice > 0.05).length;

  const monoLabel: React.CSSProperties = {
    fontFamily: "var(--font-body)", fontSize: 10, color: INK_SOFT, letterSpacing: "0.15em", textTransform: "uppercase",
  };

  if (loading) {
    return <div className="flex items-center justify-center py-24" style={{ color: INK_SOFT }}><Loader2 className="animate-spin" size={20} /></div>;
  }

  if (error) {
    return (
      <div className="flex items-start gap-3" style={{ background: "rgba(192,160,96,0.1)", border: "1px solid rgba(192,160,96,0.3)", borderRadius: 18, padding: "16px 20px", color: "#BE8A2F" }}>
        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <span style={{ fontSize: 13 }}>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: INK, fontFamily: "var(--font-body)" }}>Tarification Dynamique</h1>
        <p style={{ fontSize: 13, color: INK_SOFT, marginTop: 2 }}>{disclaimer}</p>
      </div>

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16" style={{ color: INK_SOFT }}>
          <Calendar size={32} style={{ color: "rgba(0,0,0,0.15)", marginBottom: 12 }} />
          <p style={{ fontWeight: 600, fontSize: 14 }}>Aucune propriété active</p>
        </div>
      ) : (
        <>
          {/* KPI Row */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Prix moyen actuel", value: avgCurrent ? `${avgCurrent.toFixed(0)} €` : "—", icon: Calendar, color: "#1d4ed8", bg: "rgba(59,130,246,0.1)" },
              { label: "Prix moyen suggéré (aujourd'hui)", value: avgSuggested ? `${avgSuggested.toFixed(0)} €` : "—", icon: Zap, color: ROSE, bg: "rgba(224,32,96,0.08)" },
              { label: "Écart moyen", value: avgCurrent ? `${(((avgSuggested - avgCurrent) / avgCurrent) * 100).toFixed(1)}%` : "—", icon: TrendingUp, color: "#1B7A4A", bg: "rgba(27,122,74,0.1)" },
              { label: "Biens à ajuster (>5%)", value: `${opportunities} bien${opportunities === 1 ? "" : "s"}`, icon: Info, color: "#BE8A2F", bg: "rgba(192,160,96,0.15)" },
            ].map((k, i) => (
              <div key={i} className="hp-stat-card" style={{ background: "white", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 18, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <div className="flex items-center justify-between mb-3">
                  <span style={{ fontSize: 11, color: INK_SOFT, fontWeight: 600 }}>{k.label}</span>
                  <div style={{ width: 32, height: 32, background: k.bg, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <k.icon size={15} style={{ color: k.color }} />
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: k.color, fontFamily: "var(--font-body)" }}>{k.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-6">
            {/* Table */}
            <div className="col-span-2 hp-stat-card" style={{ background: "white", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
                <h2 style={{ fontWeight: 700, color: INK, fontSize: 14 }}>Prix par propriété</h2>
                <span style={{ fontSize: 11, color: INK_SOFT }}>Règles : jour de semaine + saisons configurées</span>
              </div>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}>
                    {["Propriété", "Prix base", "Prix actuel", "Prix suggéré", "Écart", "Action"].map((h) => (
                      <th key={h} className="text-left px-5 py-3" style={monoLabel}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => {
                    const diff = p.suggestedPrice != null && p.currentPrice > 0 ? ((p.suggestedPrice - p.currentPrice) / p.currentPrice) * 100 : null;
                    return (
                      <tr key={p.propertyId} onClick={() => setSelected(p)} style={{ borderBottom: "1px solid rgba(0,0,0,0.03)", cursor: "pointer", background: selected?.propertyId === p.propertyId ? "rgba(224,32,96,0.03)" : "transparent" }}>
                        <td className="px-5 py-3.5">
                          <div style={{ fontWeight: 700, fontSize: 13, color: INK }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: INK_SOFT }}>{p.city}</div>
                        </td>
                        <td className="px-5 py-3.5" style={{ fontSize: 13, color: INK_SOFT }}>{p.hasBasePrice ? `${p.basePrice} €` : "non défini"}</td>
                        <td className="px-5 py-3.5" style={{ fontSize: 13, fontWeight: 700, color: INK }}>{p.hasBasePrice ? `${p.currentPrice} €` : "—"}</td>
                        <td className="px-5 py-3.5"><span style={{ fontSize: 13, fontWeight: 800, color: ROSE }}>{p.suggestedPrice != null ? `${p.suggestedPrice} €` : "—"}</span></td>
                        <td className="px-5 py-3.5">
                          {diff != null ? <span style={{ fontSize: 12, fontWeight: 700, color: diff >= 0 ? "#1B7A4A" : "#96123B" }}>{diff > 0 ? "+" : ""}{diff.toFixed(1)}%</span> : "—"}
                        </td>
                        <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                          {p.hasBasePrice && p.suggestedPrice != null && p.suggestedPrice !== p.currentPrice ? (
                            <button
                              onClick={() => applyPrice(p.propertyId, p.suggestedPrice as number)}
                              disabled={applying === p.propertyId}
                              style={{ fontSize: 11, fontWeight: 700, color: ROSE, background: "none", border: "none", cursor: "pointer", textDecoration: "underline", opacity: applying === p.propertyId ? 0.5 : 1 }}
                            >
                              {applying === p.propertyId ? "..." : "Appliquer"}
                            </button>
                          ) : (
                            <span style={{ fontSize: 11, color: "rgba(0,0,0,0.25)" }}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Right panel */}
            <div className="space-y-4">
              {selected && (
                <div style={{ background: "rgba(224,32,96,0.04)", border: "1px solid rgba(224,32,96,0.15)", borderRadius: 18, padding: 20 }}>
                  <h3 className="flex items-center gap-2 mb-3" style={{ fontWeight: 700, fontSize: 13, color: ROSE }}>
                    <Zap size={13} /> {selected.name} — Détail du calcul
                  </h3>
                  {!selected.hasBasePrice ? (
                    <p style={{ fontSize: 12, color: INK_SOFT }}>Aucun prix de base configuré pour ce bien — définissez-le dans la fiche propriété pour obtenir une recommandation.</p>
                  ) : selected.suggestionDetail ? (
                    <div className="space-y-2">
                      <div className="flex justify-between" style={{ fontSize: 13 }}><span style={{ color: INK_SOFT }}>Prix de base</span><span style={{ fontWeight: 700, color: INK }}>{selected.suggestionDetail.rawPrice != null ? selected.basePrice : "—"} €</span></div>
                      <div className="flex justify-between" style={{ fontSize: 13 }}><span style={{ color: INK_SOFT }}>Multiplicateur jour ({selected.suggestionDetail.weekdayLabel})</span><span style={{ fontWeight: 700, color: INK }}>×{selected.suggestionDetail.weekdayMultiplier}</span></div>
                      <div className="flex justify-between" style={{ fontSize: 13 }}><span style={{ color: INK_SOFT }}>Saison</span><span style={{ fontWeight: 700, color: INK }}>{selected.suggestionDetail.seasonLabel ?? "aucune"} (×{selected.suggestionDetail.seasonMultiplier})</span></div>
                      {(selected.suggestionDetail.clampedMin || selected.suggestionDetail.clampedMax) && (
                        <div style={{ fontSize: 11, color: "#BE8A2F" }}>Plafonné par votre borne {selected.suggestionDetail.clampedMin ? "minimum" : "maximum"}.</div>
                      )}
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(224,32,96,0.15)" }} className="flex justify-between">
                        <span style={{ fontSize: 13, fontWeight: 700, color: INK }}>Prix suggéré aujourd'hui</span>
                        <span style={{ fontWeight: 800, color: ROSE }}>{selected.suggestionDetail.finalPrice} €</span>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              <div style={{ background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.06)", borderRadius: 18, padding: 16 }}>
                <p style={{ fontSize: 11, color: INK_SOFT, lineHeight: 1.6 }}>
                  Ces recommandations sont calculées à partir de règles que vous configurez (multiplicateurs par jour de semaine, saisons manuelles, bornes min/max) — ce n'est pas un modèle prédictif basé sur des données de marché ou de concurrence. Aucun prix n'est modifié automatiquement : vous validez chaque application.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
