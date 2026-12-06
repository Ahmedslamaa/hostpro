"use client";
import { useEffect, useState } from "react";
import { CheckCircle, Zap, Plus, Trash2, Loader2, AlertCircle, ChevronDown, ChevronRight, ArrowRight, Key } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowRow {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  property_id: string | null;
  runsCount: number;
  lastRun: string | null;
  lastRunStatus: string | null;
}

interface Run {
  id: string;
  status: string;
  detail: string | null;
  created_at: string;
}

const TRIGGER_LABEL: Record<string, string> = { reservation_confirmed: "Réservation confirmée" };
const ACTION_LABEL: Record<string, string> = { create_cleaning_task: "Créer une tâche de ménage" };

const INK = "#2A0E1B";
const INK_SOFT = "#8A6B76";
const ROSE = "#C51950";
const PAPER = "#F5EAEC";

function CreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, trigger: "reservation_confirmed", action: "create_cleaning_task", property_id: null }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error || "Échec de la création");
      onCreated();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="font-bold text-[#2A0E1B] mb-1">Nouvelle automatisation</h2>
        <p className="text-xs text-[#8A6B76] mb-4">
          Un seul couple SI/ALORS est réellement exécuté pour l'instant : réservation confirmée → création d'une tâche de ménage au check-out.
        </p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#2A0E1B] mb-1.5 block">Nom</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Ménage automatique" autoFocus
              className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C51950]" />
          </div>
          <div className="flex items-center gap-2 bg-[#F5EAEC] rounded-xl px-3 py-2.5 text-sm">
            <CheckCircle size={14} className="text-[#C51950]" />
            <span className="font-semibold text-[#2A0E1B]">SI</span> Réservation confirmée
            <ArrowRight size={13} className="text-[#B79AA4]" />
            <span className="font-semibold text-[#2A0E1B]">ALORS</span> Créer tâche ménage
          </div>
          {error && <div className="text-xs text-red-600">{error}</div>}
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 border border-[#F2DDDF] text-[#2A0E1B] font-semibold py-2.5 rounded-xl text-sm hover:bg-[#F5EAEC]">Annuler</button>
            <button onClick={create} disabled={!name || saving}
              className="flex-1 bg-[#C51950] hover:bg-[#96123B] disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl text-sm">
              {saving ? "Création..." : "Créer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AutomationPage() {
  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loadingRuns, setLoadingRuns] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    fetch("/api/v1/workflows")
      .then(async (r) => {
        if (r.status === 403) throw new Error("L'automatisation n'est pas incluse dans votre offre actuelle.");
        if (!r.ok) throw new Error("Impossible de charger les automatisations.");
        return r.json();
      })
      .then(setWorkflows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const toggle = async (w: WorkflowRow) => {
    await fetch(`/api/v1/workflows/${w.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: !w.enabled }) });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/v1/workflows/${id}`, { method: "DELETE" });
    load();
  };

  const expand = async (w: WorkflowRow) => {
    if (expandedId === w.id) { setExpandedId(null); return; }
    setExpandedId(w.id);
    setLoadingRuns(true);
    try {
      const res = await fetch(`/api/v1/workflows/${w.id}/runs`);
      setRuns(res.ok ? await res.json() : []);
    } finally {
      setLoadingRuns(false);
    }
  };

  const enabledCount = workflows.filter((w) => w.enabled).length;
  const totalRuns = workflows.reduce((s, w) => s + w.runsCount, 0);

  if (loading) return <div className="flex items-center justify-center py-24" style={{ color: INK_SOFT }}><Loader2 className="animate-spin" size={20} /></div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: INK, fontFamily: "var(--font-body)" }}>Automatisation</h1>
          <p style={{ color: INK_SOFT, fontSize: 13, marginTop: 2 }}>
            Déclencheur réel : réservation confirmée → création d'une tâche de ménage. Chaque exécution est journalisée.
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: INK, color: "#F5EAEC", border: "none", fontWeight: 700, padding: "10px 18px", borderRadius: 12, cursor: "pointer", fontSize: 13 }}>
          <Plus size={15} /> Nouvelle automatisation
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3" style={{ background: "rgba(192,160,96,0.1)", border: "1px solid rgba(192,160,96,0.3)", borderRadius: 18, padding: "12px 16px", color: "#BE8A2F", fontSize: 13 }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} /><span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {[
          { label: "Automatisations actives", value: `${enabledCount}/${workflows.length}`, icon: <Zap size={17} />, color: ROSE, bg: "rgba(224,32,96,0.08)" },
          { label: "Exécutions totales", value: totalRuns, icon: <CheckCircle size={17} />, color: "#1B7A4A", bg: "rgba(27,122,74,0.1)" },
        ].map((k, i) => (
          <div key={i} className="hp-stat-card" style={{ background: "white", borderRadius: 18, border: "1px solid rgba(0,0,0,0.05)", padding: 16, display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: k.bg, color: k.color }}>{k.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: INK, fontFamily: "var(--font-body)" }}>{k.value}</div>
              <div style={{ fontSize: 11, color: INK_SOFT }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {workflows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16" style={{ color: INK_SOFT }}>
          <Zap size={32} style={{ color: "rgba(0,0,0,0.15)", marginBottom: 12 }} />
          <p style={{ fontWeight: 600, fontSize: 14 }}>Aucune automatisation configurée</p>
          <p style={{ fontSize: 12, marginTop: 4 }}>Créez votre première automatisation pour démarrer</p>
        </div>
      ) : (
        <div className="space-y-3">
          {workflows.map((w) => {
            const isExpanded = expandedId === w.id;
            return (
              <div key={w.id} className={cn("bg-white rounded-2xl border transition-all", w.enabled ? "border-[#F2DDDF]" : "border-[#EEEEEE] opacity-70")}>
                <div className="flex items-center gap-4 px-5 py-4">
                  <button onClick={() => toggle(w)} className={cn("flex-shrink-0 w-10 h-6 rounded-full transition-colors flex items-center", w.enabled ? "bg-green-500" : "bg-[#F2DDDF]")}>
                    <div className={cn("w-4 h-4 bg-white rounded-full shadow transition-transform mx-1", w.enabled ? "translate-x-4" : "translate-x-0")} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#2A0E1B]">{w.name}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#F5EAEC] text-[#8A6B76]">{TRIGGER_LABEL[w.trigger] ?? w.trigger}</span>
                    </div>
                    <p className="text-xs text-[#8A6B76] mt-0.5">ALORS {ACTION_LABEL[w.action] ?? w.action}</p>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-bold text-[#2A0E1B]">{w.runsCount}</div>
                      <div className="text-[10px] text-[#B79AA4]">exécutions</div>
                    </div>
                    <button onClick={() => expand(w)} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[#F5EAEC] text-[#8A6B76]">
                      {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    <button onClick={() => remove(w.id)} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-red-50 text-[#B79AA4] hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div className="border-t border-[#F5EAEC] px-5 py-4 bg-[#FAFAFA] rounded-b-2xl">
                    <div className="text-[10px] font-black text-[#B79AA4] uppercase tracking-widest mb-2">Journal d'exécution</div>
                    {loadingRuns ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : runs.length === 0 ? (
                      <p className="text-xs text-[#8A6B76]">Aucune exécution encore enregistrée.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {runs.map((r) => (
                          <div key={r.id} className="flex items-center gap-2 text-xs">
                            <span className={cn("w-2 h-2 rounded-full flex-shrink-0", r.status === "success" ? "bg-green-500" : "bg-red-500")} />
                            <span className="text-[#8A6B76]">{new Date(r.created_at).toLocaleString("fr-FR")}</span>
                            <span className={cn("font-semibold", r.status === "success" ? "text-green-700" : "text-red-700")}>{r.status === "success" ? "Réussi" : "Erreur"}</span>
                            {r.detail && <span className="text-[#B79AA4]">— {r.detail}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-[#F5EAEC] border border-[#F2DDDF] rounded-2xl p-4 flex items-start gap-3">
        <Key size={14} className="text-[#8A6B76] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-[#8A6B76]">
          D'autres déclencheurs (check-in, avis reçu, maintenance...) sont prévus mais pas encore câblés à une exécution réelle — ils n'apparaissent pas ici pour éviter une automatisation qui ne se déclencherait jamais.
        </p>
      </div>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreated={load} />}
    </div>
  );
}
