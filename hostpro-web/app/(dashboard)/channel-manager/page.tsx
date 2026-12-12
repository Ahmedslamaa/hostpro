"use client";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  RefreshCw, ChevronLeft, ChevronRight, Upload,
  CheckCircle, AlertTriangle, X, Plus, Minus,
  ArrowRight, BarChart2, Calendar, Settings2, FileText, Link, Trash2,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────

type Source = "airbnb" | "booking" | "abritel" | "direct" | "blocked" | "free";

interface Property { id: string; name: string; city: string; base_price_night: number | null; }
interface Reservation {
  id: string; property_id: string; guest_name: string;
  check_in: string; check_out: string; nights: number; source: string; status: string;
}
interface IcalFeed {
  id: string; property_id: string; platform: string; url: string;
  direction: string; is_active: boolean; last_sync: string | null;
  property: { id: string; name: string };
}

const SOURCE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  airbnb:  { bg: "bg-[#C51950]",  text: "text-white",     label: "Airbnb"   },
  booking: { bg: "bg-blue-500",   text: "text-white",     label: "Booking"  },
  abritel: { bg: "bg-cyan-500",   text: "text-white",     label: "Abritel"  },
  direct:  { bg: "bg-green-500",  text: "text-white",     label: "Direct"   },
  blocked: { bg: "bg-[#B79AA4]",  text: "text-white",     label: "Bloqué"   },
  free:    { bg: "bg-white",      text: "text-[#8A6B76]", label: "Libre"    },
};

const PLATFORM_META: Record<string, { name: string; logo: string; color: string; bg: string; commission: string }> = {
  airbnb:  { name: "Airbnb",        logo: "A", color: "text-[#C51950]", bg: "bg-[#C51950]/10", commission: "3%"  },
  booking: { name: "Booking.com",   logo: "B", color: "text-blue-600",  bg: "bg-blue-50",      commission: "15%" },
  abritel: { name: "Abritel/VRBO",  logo: "V", color: "text-cyan-600",  bg: "bg-cyan-50",      commission: "8%"  },
  direct:  { name: "Direct / Site", logo: "D", color: "text-green-600", bg: "bg-green-50",     commission: "0%"  },
  expedia: { name: "Expedia",       logo: "E", color: "text-amber-600", bg: "bg-amber-50",     commission: "20%" },
  other:   { name: "Autre / iCal",  logo: "i", color: "text-[#7A4C5E]", bg: "bg-[#FBEEE2]",     commission: "—"   },
};

// ── Helpers ────────────────────────────────────────────────────

function buildGridFromReservations(
  properties: Property[],
  reservations: Reservation[],
  daysCount = 35
): Record<string, Record<string, { source: string; guestName?: string; isStart?: boolean; isEnd?: boolean; isMid?: boolean }>> {
  const grid: Record<string, Record<string, { source: string; guestName?: string; isStart?: boolean; isEnd?: boolean; isMid?: boolean }>> = {};
  const today = new Date(); today.setHours(0,0,0,0);

  properties.forEach(p => {
    grid[p.id] = {};
    for (let d = 0; d < daysCount; d++) {
      const dt = new Date(today); dt.setDate(today.getDate() + d);
      grid[p.id][dt.toISOString().slice(0,10)] = { source: "free" };
    }
  });

  reservations.filter(r => r.status !== "cancelled").forEach(r => {
    if (!grid[r.property_id]) return;
    const start = new Date(r.check_in); start.setHours(0,0,0,0);
    const end   = new Date(r.check_out); end.setHours(0,0,0,0);
    const nights = Math.round((end.getTime() - start.getTime()) / 86400000);
    for (let i = 0; i < nights; i++) {
      const dt = new Date(start); dt.setDate(start.getDate() + i);
      const key = dt.toISOString().slice(0,10);
      if (grid[r.property_id]?.[key] !== undefined) {
        grid[r.property_id][key] = {
          source: (r.source?.toLowerCase() ?? "direct") as Source,
          guestName: r.guest_name,
          isStart: i === 0,
          isEnd: i === nights - 1,
          isMid: i > 0 && i < nights - 1,
        };
      }
    }
  });

  return grid;
}

function formatSince(iso: string | null): string {
  if (!iso) return "Jamais";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 2) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h}h`;
  return `Il y a ${Math.floor(h/24)}j`;
}

// ── Availability Matrix ────────────────────────────────────────

function AvailabilityMatrix({ properties, reservations }: { properties: Property[]; reservations: Reservation[] }) {
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<{ propId: string; date: string } | null>(null);
  const DAYS_VISIBLE = 21;

  const days = useMemo(() => {
    const today = new Date(); today.setHours(0,0,0,0);
    return Array.from({ length: DAYS_VISIBLE }, (_, i) => {
      const d = new Date(today); d.setDate(today.getDate() + offset + i); return d;
    });
  }, [offset]);

  const grid = useMemo(() => buildGridFromReservations(properties, reservations), [properties, reservations]);

  const dayLabels = ["D", "L", "M", "M", "J", "V", "S"];
  const isToday = (d: Date) => { const t = new Date(); return d.toDateString() === t.toDateString(); };
  const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

  if (properties.length === 0) {
    return (
      <div className="bg-white border border-[#F2DDDF] rounded-2xl p-12 text-center">
        <Calendar size={32} className="text-[#F2DDDF] mx-auto mb-3" />
        <p className="font-semibold text-[#2A0E1B]">Aucune propriété</p>
        <p className="text-sm text-[#8A6B76] mt-1">Ajoutez un bien depuis <strong>Propriétés  Ajouter un bien</strong></p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#F2DDDF] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DDDF]">
        <div className="flex items-center gap-2">
          <button onClick={() => setOffset(o => Math.max(0, o - 7))} disabled={offset === 0}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#F2DDDF] hover:bg-[#F5EAEC] disabled:opacity-30 transition-colors">
            <ChevronLeft size={14} />
          </button>
          <button onClick={() => setOffset(0)} className="px-3 py-1.5 text-xs font-semibold border border-[#F2DDDF] rounded-lg hover:bg-[#F5EAEC] transition-colors">
            Aujourd'hui
          </button>
          <button onClick={() => setOffset(o => o + 7)}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#F2DDDF] hover:bg-[#F5EAEC] transition-colors">
            <ChevronRight size={14} />
          </button>
          <span className="text-sm font-semibold text-[#2A0E1B] ml-2">
            {days[0].toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}  {days[days.length-1].toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {(["airbnb","booking","abritel","direct","blocked","free"]).map(s => (
            <div key={s} className="flex items-center gap-1">
              <div className={`w-2.5 h-2.5 rounded-sm ${SOURCE_STYLE[s]?.bg ?? "bg-[#F2DDDF]"}`} />
              <span className="text-[10px] text-[#8A6B76]">{SOURCE_STYLE[s]?.label ?? s}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth: "900px" }}>
          <thead>
            <tr>
              <th className="sticky left-0 bg-white z-10 w-36 px-4 py-2 text-left border-b border-r border-[#F2DDDF]">
                <span className="text-xs font-bold text-[#8A6B76] uppercase tracking-wide">Propriété</span>
              </th>
              {days.map(d => (
                <th key={d.toISOString()} className={`border-b border-[#F2DDDF] px-0.5 py-1.5 text-center w-10 ${isWeekend(d) ? "bg-[#FAFAFA]" : "bg-white"} ${isToday(d) ? "bg-[#C51950]/5" : ""}`}>
                  <div className={`text-[9px] font-semibold mb-0.5 ${isToday(d) ? "text-[#C51950]" : "text-[#B79AA4]"}`}>{dayLabels[d.getDay()]}</div>
                  <div className={`text-xs font-black ${isToday(d) ? "text-[#C51950]" : "text-[#2A0E1B]"}`}>{d.getDate()}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {properties.map((prop, pi) => (
              <tr key={prop.id} className={pi % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]/50"}>
                <td className="sticky left-0 bg-inherit z-10 border-r border-b border-[#F2DDDF] px-4 py-2">
                  <div className="font-semibold text-sm text-[#2A0E1B] truncate">{prop.name}</div>
                  <div className="text-xs text-[#8A6B76]">{prop.city}</div>
                </td>
                {days.map(d => {
                  const key = d.toISOString().slice(0,10);
                  const cell = grid[prop.id]?.[key] ?? { source: "free" };
                  const st = SOURCE_STYLE[cell.source] ?? SOURCE_STYLE.free;
                  const isSelected = selected?.propId === prop.id && selected?.date === key;
                  return (
                    <td key={key}
                      className={`border-b border-r border-[#F5EAEC] p-0.5 cursor-pointer ${isWeekend(d) ? "bg-[#FAFAFA]/70" : ""}`}
                      onClick={() => setSelected(isSelected ? null : { propId: prop.id, date: key })}
                    >
                      <div className={`h-9 rounded flex items-center justify-center text-[9px] font-bold transition-all ${st.bg} ${st.text} ${isSelected ? "ring-2 ring-[#2A0E1B] ring-offset-1" : ""} ${cell.source === "free" ? "border border-[#F2DDDF]/50 hover:bg-[#F5EAEC]" : "hover:opacity-80"} ${cell.isStart ? "rounded-l-lg rounded-r-none" : ""} ${cell.isEnd ? "rounded-r-lg rounded-l-none" : ""} ${cell.isMid ? "rounded-none" : ""}`}>
                        {cell.isStart && cell.guestName
                          ? <span className="px-1 truncate max-w-[36px]">{cell.guestName.split(" ")[0]}</span>
                          : cell.source === "free" ? <span className="text-[#F2DDDF]">·</span> : null}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="px-5 py-3 border-t border-[#F2DDDF] bg-[#F5EAEC] flex items-center gap-3">
          <span className="text-sm text-[#2A0E1B] font-medium">
            {properties.find(p => p.id === selected.propId)?.name} · {new Date(selected.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button className="flex items-center gap-1.5 bg-[#2A0E1B] text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#444] transition-colors">
              <Minus size={11} /> Bloquer
            </button>
            <button className="flex items-center gap-1.5 bg-[#C51950] text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#96123B] transition-colors">
              <Plus size={11} /> Réservation
            </button>
            <button onClick={() => setSelected(null)} className="text-[#8A6B76] hover:text-[#2A0E1B]"><X size={14} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Connect tab (RÉEL) ─────────────────────────────────────────

function ConnectTab({ properties, feeds, onFeedAdded, onFeedDeleted, onSync }: {
  properties: Property[];
  feeds: IcalFeed[];
  onFeedAdded: () => void;
  onFeedDeleted: (id: string) => void;
  onSync: (feedId: string) => Promise<{ imported: number; skipped: number }>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ property_id: "", platform: "airbnb", url: "", direction: "import" });
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<Record<string, { imported: number; skipped: number }>>({});

  const platformsWithFeeds = useMemo(() => {
    const map: Record<string, { count: number; lastSync: string | null }> = {};
    feeds.forEach(f => {
      if (!map[f.platform]) map[f.platform] = { count: 0, lastSync: null };
      map[f.platform].count++;
      if (f.last_sync && (!map[f.platform].lastSync || f.last_sync > map[f.platform].lastSync!)) {
        map[f.platform].lastSync = f.last_sync;
      }
    });
    return map;
  }, [feeds]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.property_id || !form.url) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/ical/feeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { onFeedAdded(); setShowAdd(false); setForm({ property_id: "", platform: "airbnb", url: "", direction: "import" }); }
    } finally { setSaving(false); }
  };

  const handleSync = async (feedId: string) => {
    setSyncing(feedId);
    try {
      const result = await onSync(feedId);
      setSyncResult(prev => ({ ...prev, [feedId]: result }));
    } finally { setSyncing(null); }
  };

  const handleDelete = async (feedId: string) => {
    if (!confirm("Supprimer ce flux iCal ?")) return;
    await fetch(`/api/v1/ical/feeds/${feedId}`, { method: "DELETE" });
    onFeedDeleted(feedId);
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-2xl p-4">
          <div className="text-2xl font-black text-green-600">{Object.keys(platformsWithFeeds).length}</div>
          <div className="text-xs text-[#8A6B76]">Plateformes connectées</div>
        </div>
        <div className="bg-[#C51950]/10 rounded-2xl p-4">
          <div className="text-2xl font-black text-[#C51950]">{feeds.length}</div>
          <div className="text-xs text-[#8A6B76]">Flux iCal actifs</div>
        </div>
        <div className="bg-blue-50 rounded-2xl p-4">
          <div className="text-2xl font-black text-blue-600">{properties.length}</div>
          <div className="text-xs text-[#8A6B76]">Propriétés gérées</div>
        </div>
      </div>

      {/* Add feed button */}
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-[#2A0E1B]">Flux iCal connectés</h2>
        <button onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-[#C51950] hover:bg-[#96123B] text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors">
          <Plus size={14} /> Ajouter un flux iCal
        </button>
      </div>

      {/* Add feed form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-4">
          <p className="font-bold text-blue-800 text-sm">Connecter un calendrier iCal</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#8A6B76] mb-1">Propriété *</label>
              <select required value={form.property_id} onChange={e => setForm({...form, property_id: e.target.value})}
                className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C51950]">
                <option value="">Choisir un bien...</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8A6B76] mb-1">Plateforme *</label>
              <select value={form.platform} onChange={e => setForm({...form, platform: e.target.value})}
                className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C51950]">
                {Object.entries(PLATFORM_META).map(([id, m]) => <option key={id} value={id}>{m.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#8A6B76] mb-1">URL iCal (.ics) *</label>
            <input required type="url" value={form.url} onChange={e => setForm({...form, url: e.target.value})}
              placeholder="https://www.airbnb.fr/calendar/ical/XXXXXXX.ics?s=..."
              className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C51950]" />
            <p className="text-xs text-blue-600 mt-1.5">
              Airbnb  Calendrier  Exporter le calendrier  Copier le lien iCal
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#8A6B76] mb-1">Direction</label>
            <select value={form.direction} onChange={e => setForm({...form, direction: e.target.value})}
              className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C51950]">
              <option value="import">Import (importer leurs réservations)</option>
              <option value="export">Export (exporter mes dispos)</option>
              <option value="both">Bidirectionnel</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowAdd(false)}
              className="flex-1 border border-[#F2DDDF] text-[#8A6B76] rounded-xl py-2 text-sm font-semibold hover:bg-white transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-[#C51950] text-white rounded-xl py-2 text-sm font-bold hover:bg-[#96123B] transition-colors disabled:opacity-50">
              {saving ? "Enregistrement..." : "Ajouter et synchroniser"}
            </button>
          </div>
        </form>
      )}

      {/* Feeds list */}
      {feeds.length === 0 ? (
        <div className="bg-white border border-[#F2DDDF] rounded-2xl p-10 text-center">
          <Link size={28} className="text-[#F2DDDF] mx-auto mb-3" />
          <p className="font-semibold text-[#2A0E1B]">Aucun flux iCal connecté</p>
          <p className="text-sm text-[#8A6B76] mt-1">Cliquez sur <strong>Ajouter un flux iCal</strong> pour connecter Airbnb, Booking ou autre.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feeds.map(feed => {
            const meta = PLATFORM_META[feed.platform] ?? PLATFORM_META.other;
            const result = syncResult[feed.id];
            return (
              <div key={feed.id} className="bg-white border border-[#F2DDDF] rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 ${meta.bg} rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${meta.color}`}>
                    {meta.logo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#2A0E1B] text-sm">{meta.name}</span>
                        <span className="text-xs text-[#8A6B76] ml-2"> {feed.property.name}</span>
                        <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${feed.direction === "import" ? "bg-blue-50 text-blue-600" : feed.direction === "export" ? "bg-green-50 text-green-600" : "bg-purple-50 text-purple-600"}`}>
                          {feed.direction === "import" ? "↓ Import" : feed.direction === "export" ? "↑ Export" : "↕ Bidirectionnel"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => handleSync(feed.id)} disabled={syncing === feed.id}
                          className="flex items-center gap-1.5 bg-[#C51950] hover:bg-[#96123B] text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                          <RefreshCw size={11} className={syncing === feed.id ? "animate-spin" : ""} />
                          {syncing === feed.id ? "Sync..." : "Synchroniser"}
                        </button>
                        <button onClick={() => handleDelete(feed.id)}
                          className="w-7 h-7 flex items-center justify-center text-[#B79AA4] hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#B79AA4] mt-1 truncate font-mono">{feed.url}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-[#8A6B76]">Dernière sync : <strong>{formatSince(feed.last_sync)}</strong></span>
                      {result && (
                        <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full font-semibold">
                           {result.imported} importées · {result.skipped} doublons
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* iCal help */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <p className="font-bold text-amber-800 text-sm mb-2">Comment trouver votre URL iCal Airbnb ?</p>
        <ol className="space-y-1.5 text-sm text-amber-700">
          <li>1. Airbnb  <strong>Tableau de bord propriétaire</strong>  Calendrier</li>
          <li>2. Cliquez sur <strong>Disponibilités</strong> en haut à droite</li>
          <li>3. Faites défiler jusqu'à <strong>Synchroniser les calendriers</strong></li>
          <li>4. Cliquez sur <strong>Exporter le calendrier</strong>  Copiez le lien</li>
        </ol>
      </div>
    </div>
  );
}

// ── Rate Manager (garde les propriétés réelles) ─────────────────

function RateManager({ properties }: { properties: Property[] }) {
  const [rates, setRates] = useState<Array<Property & { rates: Record<string, number> }>>([]);

  useEffect(() => {
    setRates(properties.map(p => {
      let parsed: Record<string, number> = {};
      try { parsed = JSON.parse((p as any).platform_rates || "{}"); } catch { /* valeur par défaut si JSON invalide */ }
      return { ...p, rates: parsed };
    }));
  }, [properties]);

  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (propId: string) => {
    const prop = rates.find(p => p.id === propId);
    if (!prop) return;
    setSaving(propId);
    setError(null);
    try {
      const res = await fetch(`/api/v1/properties/${propId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base_price_night: prop.base_price_night, platform_rates: prop.rates }),
      });
      if (!res.ok) throw new Error("Échec de l'enregistrement");
      setSaved(propId);
      setTimeout(() => setSaved(null), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(null);
    }
  };

  if (properties.length === 0) return (
    <div className="bg-white border border-[#F2DDDF] rounded-2xl p-10 text-center">
      <p className="text-[#8A6B76]">Ajoutez un bien pour gérer ses tarifs.</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
        Ces valeurs sont des <strong>tarifs de référence</strong> enregistrés dans Host Pro pour votre propre suivi.
        Host Pro n'a pas d'accès API pour pousser automatiquement un prix vers Airbnb, Booking.com ou Abritel —
        reportez ces montants manuellement dans chaque extranet.
      </div>
      {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-2 text-xs text-red-700">{error}</div>}
      {rates.map(prop => (
        <div key={prop.id} className="bg-white border border-[#F2DDDF] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DDDF] bg-[#FAFAFA]">
            <div>
              <span className="font-bold text-sm text-[#2A0E1B]">{prop.name}</span>
              <span className="text-xs text-[#8A6B76] ml-2">{prop.city}</span>
            </div>
            <button onClick={() => handleSave(prop.id)} disabled={!!saving}
              className="flex items-center gap-1.5 bg-[#C51950] hover:bg-[#96123B] text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
              {saving === prop.id ? <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Enregistrement...</>
                : saved === prop.id ? <><CheckCircle size={12} /> Enregistré</>
                : <><ArrowRight size={12} /> Enregistrer</>}
            </button>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-bold text-[#2A0E1B] mb-1.5 block">Tarif de base / nuit</label>
                <div className="relative">
                  <input type="number" value={prop.base_price_night ?? 0}
                    onChange={e => setRates(r => r.map(p => p.id === prop.id ? { ...p, base_price_night: Number(e.target.value) } : p))}
                    className="w-full border-2 border-[#2A0E1B] rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-[#C51950] pr-8" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A6B76] text-sm">€</span>
                </div>
              </div>
              {["airbnb","booking","abritel"].map(pl => (
                <div key={pl}>
                  <label className={`text-xs font-bold mb-1.5 block ${PLATFORM_META[pl].color}`}>{PLATFORM_META[pl].name}</label>
                  <div className="relative">
                    <input type="number" value={prop.rates[pl] ?? prop.base_price_night ?? 0}
                      onChange={e => setRates(r => r.map(p => p.id === prop.id ? { ...p, rates: { ...p.rates, [pl]: Number(e.target.value) } } : p))}
                      className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#C51950] pr-8" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A6B76] text-sm">€</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── CSV Import ─────────────────────────────────────────────────

function CsvImport({ properties }: { properties: Property[] }) {
  const [platform, setPlatform] = useState("airbnb");
  const [propertyId, setPropertyId] = useState("");
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number; errors?: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImport = async () => {
    if (!file || !propertyId) return;
    setImporting(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("property_id", propertyId);
      form.append("platform", platform);
      const res = await fetch("/api/v1/reservations/import", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Échec de l'import");
      setResult({ imported: data.imported, skipped: data.skipped, errors: data.errors });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'import");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-3">
        {["airbnb","booking","abritel"].map(id => {
          const m = PLATFORM_META[id];
          return (
            <button key={id} onClick={() => { setPlatform(id); setFile(null); setResult(null); }}
              className={`flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all ${platform === id ? "border-[#C51950] bg-[#C51950]/5" : "border-[#F2DDDF] bg-white hover:border-[#2A0E1B]"}`}>
              <div className={`w-8 h-8 ${m.bg} rounded-xl flex items-center justify-center font-black text-sm ${m.color}`}>{m.logo}</div>
              <span className={`font-semibold text-sm ${platform === id ? "text-[#C51950]" : "text-[#2A0E1B]"}`}>{m.name}</span>
            </button>
          );
        })}
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-700">
        Format attendu (en-têtes) : <code className="bg-white px-1 rounded">guest_name, check_in, check_out, total_amount</code> — dates au format <code className="bg-white px-1 rounded">YYYY-MM-DD</code>. Les lignes invalides sont ignorées et listées après l'import.
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#8A6B76] mb-1.5">Propriété concernée *</label>
        <select value={propertyId} onChange={e => setPropertyId(e.target.value)}
          className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C51950] max-w-xs">
          <option value="">Choisir un bien...</option>
          {properties.map(p => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}
        </select>
      </div>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) { setFile(f); setResult(null); } }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all ${dragging ? "border-[#C51950] bg-[#C51950]/5" : file ? "border-green-400 bg-green-50" : "border-[#F2DDDF] hover:border-[#C51950]/40"}`}
      >
        <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
        {file ? (
          <><CheckCircle size={32} className="text-green-500" />
            <p className="font-semibold text-sm text-[#2A0E1B]">{file.name}</p>
            <button onClick={e => { e.stopPropagation(); setFile(null); }} className="text-xs text-red-400 hover:text-red-600">Supprimer</button>
          </>
        ) : (
          <><Upload size={32} className="text-[#F2DDDF]" />
            <p className="font-semibold text-sm text-[#8A6B76]">Glissez votre fichier CSV ici</p>
            <p className="text-xs text-[#B79AA4]">ou cliquez pour parcourir</p>
          </>
        )}
      </div>
      {file && !result && (
        <button onClick={handleImport} disabled={importing || !propertyId}
          className="w-full bg-[#C51950] hover:bg-[#96123B] text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
          {importing ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Import...</> : <><FileText size={15} /> Importer les réservations</>}
        </button>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>
      )}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-green-800 text-sm">{result.imported} réservations importées</p>
              <p className="text-xs text-green-700">{result.skipped} ligne{result.skipped === 1 ? "" : "s"} ignorée{result.skipped === 1 ? "" : "s"} (invalide{result.skipped === 1 ? "" : "s"})</p>
            </div>
          </div>
          {result.errors && result.errors.length > 0 && (
            <ul className="mt-2 ml-9 text-xs text-green-800/70 list-disc space-y-0.5">
              {result.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────

const TABS = [
  { id: "matrix",  label: "Matrice dispo", icon: Calendar  },
  { id: "rates",   label: "Tarifs",        icon: BarChart2 },
  { id: "import",  label: "Import CSV",    icon: Upload    },
  { id: "connect", label: "Connexions",    icon: Settings2 },
] as const;

export default function ChannelManagerPage() {
  const [tab, setTab] = useState<"matrix" | "rates" | "import" | "connect">("matrix");
  const [properties, setProperties] = useState<Property[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [feeds, setFeeds] = useState<IcalFeed[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState<string>("—");

  const loadData = useCallback(async () => {
    try {
      const [pRes, rRes, fRes] = await Promise.all([
        fetch("/api/v1/properties"),
        fetch("/api/v1/reservations?limit=200"),
        fetch("/api/v1/ical/feeds"),
      ]);
      const [p, r, f] = await Promise.all([pRes.json(), rRes.json(), fRes.json()]);
      setProperties(Array.isArray(p) ? p : p.data ?? []);
      setReservations(Array.isArray(r) ? r : r.data ?? []);
      setFeeds(Array.isArray(f) ? f : []);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSyncAll = async () => {
    setSyncing(true);
    try {
      await Promise.all(feeds.map(f => fetch(`/api/v1/ical/feeds/${f.id}/sync`, { method: "POST" })));
      await loadData();
      setLastSync(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
    } finally { setSyncing(false); }
  };

  const handleSync = async (feedId: string) => {
    const res = await fetch(`/api/v1/ical/feeds/${feedId}/sync`, { method: "POST" });
    const data = await res.json();
    await loadData();
    return { imported: data.imported ?? 0, skipped: data.skipped ?? 0 };
  };

  const handleFeedDeleted = (id: string) => setFeeds(f => f.filter(x => x.id !== id));

  const connectedPlatforms = Array.from(new Set(feeds.map(f => f.platform))).length;
  const activeRes = reservations.filter(r => r.status !== "cancelled").length;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-[#C51950] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const INK = "#2A0E1B";
  const INK_SOFT = "#8A6B76";
  const ROSE = "#C51950";
  const PAPER = "#F5EAEC";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: INK, fontFamily: "var(--font-body)" }}>Channel Manager</h1>
          <p style={{ fontSize: 13, color: INK_SOFT, marginTop: 2 }}>Matrice dispo · Tarifs multi-plateformes · Import CSV · Sync iCal</p>
        </div>
        <div className="flex items-center gap-3">
          {lastSync !== "—" && (
            <span style={{ fontSize: 11, color: INK_SOFT, background: PAPER, border: "1px solid rgba(0,0,0,0.08)", borderRadius: 10, padding: "8px 12px" }}>
               Synchronisé à {lastSync}
            </span>
          )}
          <button onClick={handleSyncAll} disabled={syncing || feeds.length === 0}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              background: ROSE, color: "white", fontSize: 13, fontWeight: 700,
              padding: "10px 18px", borderRadius: 12, border: "none", cursor: "pointer",
              opacity: (syncing || feeds.length === 0) ? 0.5 : 1,
            }}>
            <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
            {syncing ? "Synchronisation..." : "Tout synchroniser"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Plateformes connectées", value: `${connectedPlatforms}`, color: "#1B7A4A", bg: "rgba(27,122,74,0.1)" },
          { label: "Réservations actives",   value: `${activeRes}`,          color: ROSE,      bg: "rgba(224,32,96,0.08)" },
          { label: "Propriétés gérées",      value: `${properties.length}`,  color: "#1d4ed8", bg: "rgba(59,130,246,0.1)" },
          { label: "Flux iCal actifs",       value: `${feeds.length}`,       color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, borderRadius: 18, padding: 16 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: "var(--font-body)" }}>{s.value}</div>
            <div style={{ fontSize: 11, color: INK_SOFT, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 w-fit" style={{ background: PAPER, padding: 4, borderRadius: 14 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 10,
              fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer",
              background: tab === t.id ? "white" : "transparent",
              color: tab === t.id ? INK : INK_SOFT,
              boxShadow: tab === t.id ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "matrix"  && <AvailabilityMatrix properties={properties} reservations={reservations} />}
      {tab === "rates"   && <RateManager properties={properties} />}
      {tab === "import"  && <CsvImport properties={properties} />}
      {tab === "connect" && (
        <ConnectTab
          properties={properties}
          feeds={feeds}
          onFeedAdded={loadData}
          onFeedDeleted={handleFeedDeleted}
          onSync={handleSync}
        />
      )}
    </div>
  );
}
