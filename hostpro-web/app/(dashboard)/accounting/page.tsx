"use client";
import { useEffect, useState } from "react";
import { Euro, FileText, AlertCircle, RefreshCw, Plus, Calendar, Download, Trash2, TrendingDown } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

const SOURCE_LABEL: Record<string, string> = { airbnb: "Airbnb", booking: "Booking.com", abritel: "Abritel", direct: "Direct", manual: "Manuel" };
const PAYMENT_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  expected: { label: "Attendu", color: "#BE8A2F", bg: "rgba(192,160,96,0.15)" },
  invoiced: { label: "Facturé", color: "#1d4ed8", bg: "rgba(59,130,246,0.1)" },
  collected: { label: "Encaissé", color: "#1B7A4A", bg: "rgba(27,122,74,0.1)" },
};

function isBlocked(name: string | null) {
  const lower = (name || "").toLowerCase();
  return lower.includes("not available") || lower.includes("unavailable");
}

interface Expense { id: string; label: string; category: string; amount: number; expense_date: string; property_id: string | null }

function AddExpenseModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, amount: parseFloat(amount), expense_date: date, category: "other" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error || "Échec de l'ajout");
      onAdded();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h2 className="font-bold text-[#2A0E1B] mb-4">Ajouter une dépense</h2>
        <div className="space-y-3">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Libellé (ex: Ménage, Assurance...)" autoFocus
            className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C51950]" />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" step="0.01" placeholder="Montant (€)"
            className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C51950]" />
          <input value={date} onChange={(e) => setDate(e.target.value)} type="date"
            className="w-full border border-[#F2DDDF] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#C51950]" />
          {error && <div className="text-xs text-red-600">{error}</div>}
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 border border-[#F2DDDF] text-[#2A0E1B] font-semibold py-2.5 rounded-xl text-sm hover:bg-[#F5EAEC]">Annuler</button>
            <button onClick={save} disabled={!label || !amount || saving}
              className="flex-1 bg-[#C51950] hover:bg-[#96123B] disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl text-sm">
              {saving ? "Ajout..." : "Ajouter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountingPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");
  const [showAddExpense, setShowAddExpense] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/v1/reservations?limit=200").then((r) => r.json()).catch(() => []),
      fetch("/api/v1/expenses").then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]).then(([res, exp]) => {
      setReservations(Array.isArray(res) ? res : []);
      setExpenses(Array.isArray(exp) ? exp : []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const now = new Date();
  const periodStart = (() => {
    if (period === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
    if (period === "quarter") return new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    return new Date(now.getFullYear(), 0, 1);
  })();

  const income = reservations.filter((r) => !isBlocked(r.guest_name) && r.status !== "cancelled" && new Date(r.check_in) >= periodStart);
  const periodExpenses = expenses.filter((e) => new Date(e.expense_date) >= periodStart);

  const totalRevenue = income.reduce((s, r) => s + (r.total_price ?? r.total_amount ?? 0), 0);
  const collectedRevenue = income.filter((r) => r.payment_status === "collected").reduce((s, r) => s + (r.total_price ?? r.total_amount ?? 0), 0);
  const totalExpenses = periodExpenses.reduce((s, e) => s + e.amount, 0);
  const totalNights = income.reduce((s, r) => s + (r.nights || 0), 0);
  const hasAmounts = income.some((r) => (r.total_price ?? r.total_amount ?? 0) > 0);
  const result = totalRevenue - totalExpenses;

  const PERIOD_LABELS = { month: "Ce mois", quarter: "Trimestre", year: "Cette année" };
  const INK = "#2A0E1B", INK_SOFT = "#8A6B76", ROSE = "#C51950", PAPER = "#F5EAEC";
  const monoLabel: React.CSSProperties = { fontFamily: "var(--font-body)", fontSize: 10, color: INK_SOFT, letterSpacing: "0.15em", textTransform: "uppercase" };

  const updatePaymentStatus = async (id: string, payment_status: string) => {
    await fetch(`/api/v1/reservations/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payment_status }) });
    load();
  };

  const deleteExpense = async (id: string) => {
    await fetch(`/api/v1/expenses/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p style={{ fontSize: 13, color: INK_SOFT }}>Suivi financier de gestion — basé sur vos réservations et dépenses réelles. Ne remplace pas une comptabilité légale/fiscale certifiée.</p>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowAddExpense(true)} style={{ display: "flex", alignItems: "center", gap: 8, background: INK, color: "#F5EAEC", border: "none", padding: "8px 14px", borderRadius: 12, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
            <Plus size={13} /> Dépense
          </button>
          <a href="/api/v1/accounting/export" style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(0,0,0,0.1)", color: INK_SOFT, padding: "8px 14px", borderRadius: 12, background: "white", textDecoration: "none", fontSize: 12, fontWeight: 600 }}>
            <Download size={13} /> Export CSV
          </a>
          <button onClick={load} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid rgba(0,0,0,0.1)", color: INK_SOFT, padding: "8px 14px", borderRadius: 12, background: "white", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
            <RefreshCw size={13} /> Actualiser
          </button>
          <div className="flex items-center gap-1" style={{ background: "white", border: "1px solid rgba(0,0,0,0.08)", borderRadius: 14, padding: 4 }}>
            {(["month", "quarter", "year"] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} style={{ padding: "7px 12px", borderRadius: 10, fontSize: 12, fontWeight: 600, border: "none", cursor: "pointer", background: period === p ? INK : "transparent", color: period === p ? "#F5EAEC" : INK_SOFT }}>
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!loading && !hasAmounts && income.length > 0 && (
        <div className="flex items-start gap-3" style={{ background: "rgba(192,160,96,0.1)", border: "1px solid rgba(192,160,96,0.3)", borderRadius: 18, padding: "12px 16px", fontSize: 13, color: "#BE8A2F" }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
          <span><strong>Montants non disponibles</strong> — Le format iCal Airbnb ne transmet pas les prix. Cliquez sur une réservation pour ajouter le montant manuellement.</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 animate-pulse" style={{ background: "white", borderRadius: 18, border: "1px solid rgba(0,0,0,0.05)" }} />)}</div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {[
            { icon: Euro, bg: "rgba(27,122,74,0.1)", color: "#1B7A4A", value: hasAmounts ? formatCurrency(totalRevenue) : "—", label: "Revenus (réservations)", sub: `dont ${formatCurrency(collectedRevenue)} encaissés` },
            { icon: TrendingDown, bg: "rgba(192,0,64,0.08)", color: "#96123B", value: formatCurrency(totalExpenses), label: "Dépenses" },
            { icon: FileText, bg: "rgba(224,32,96,0.08)", color: ROSE, value: formatCurrency(result), label: "Résultat de gestion", sub: "Revenus − Dépenses" },
            { icon: Calendar, bg: "rgba(59,130,246,0.1)", color: "#1d4ed8", value: totalNights, label: "Nuits louées" },
          ].map((k, i) => (
            <div key={i} className="hp-stat-card" style={{ background: "white", borderRadius: 18, border: "1px solid rgba(0,0,0,0.05)", padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <div style={{ width: 40, height: 40, background: k.bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                <k.icon size={17} style={{ color: k.color }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: INK, fontFamily: "var(--font-body)" }}>{k.value}</div>
              <div style={{ fontSize: 13, color: INK_SOFT }}>{k.label}</div>
              {k.sub && <div style={{ fontSize: 10, color: "rgba(0,0,0,0.35)", marginTop: 4 }}>{k.sub}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Revenus */}
      <div className="hp-stat-card" style={{ background: "white", borderRadius: 18, border: "1px solid rgba(0,0,0,0.05)", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
          <h2 style={{ fontWeight: 700, color: INK, fontSize: 14 }}>Réservations — {PERIOD_LABELS[period]}</h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-12 animate-pulse" style={{ background: PAPER, borderRadius: 10 }} />)}</div>
        ) : income.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: INK_SOFT }}>
            <FileText size={32} style={{ color: "rgba(0,0,0,0.15)", marginBottom: 12 }} />
            <p style={{ fontWeight: 600, fontSize: 14 }}>Aucune réservation sur cette période</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: PAPER, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                {["Voyageur", "Bien", "Check-in", "Check-out", "Source", "Statut paiement", "Montant"].map((h) => (
                  <th key={h} className="text-left px-5 py-3" style={monoLabel}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {income.map((r) => {
                const amount = r.total_price ?? r.total_amount ?? null;
                const ps = PAYMENT_LABEL[r.payment_status] ?? PAYMENT_LABEL.expected;
                return (
                  <tr key={r.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}>
                    <td className="px-5 py-3.5"><div style={{ fontWeight: 700, color: INK, fontSize: 13 }}>{r.guest_name === "Reserved" ? "Voyageur Airbnb" : r.guest_name}</div></td>
                    <td className="px-5 py-3.5" style={{ color: INK_SOFT, fontSize: 13 }}>{r.property_name}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap" style={{ color: INK_SOFT, fontSize: 13 }}>{formatDate(r.check_in)}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap" style={{ color: INK_SOFT, fontSize: 13 }}>{formatDate(r.check_out)}</td>
                    <td className="px-5 py-3.5"><span style={{ fontSize: 9, fontWeight: 800, padding: "4px 8px", borderRadius: 99, letterSpacing: "0.1em", background: "rgba(224,32,96,0.08)", color: "#96123B" }}>{SOURCE_LABEL[r.source] ?? r.source}</span></td>
                    <td className="px-5 py-3.5">
                      <select value={r.payment_status ?? "expected"} onChange={(e) => updatePaymentStatus(r.id, e.target.value)}
                        style={{ fontSize: 10, fontWeight: 800, padding: "4px 8px", borderRadius: 99, border: "none", cursor: "pointer", background: ps.bg, color: ps.color }}>
                        {Object.entries(PAYMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3.5" style={{ fontWeight: 700, fontSize: 13 }}>
                      {amount > 0 ? <span style={{ color: "#1B7A4A" }}>{formatCurrency(amount)}</span> : <Link href={`/reservations/${r.id}`} style={{ fontSize: 11, color: ROSE, textDecoration: "underline", fontWeight: 600 }}>+ Ajouter</Link>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dépenses */}
      <div className="hp-stat-card" style={{ background: "white", borderRadius: 18, border: "1px solid rgba(0,0,0,0.05)", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
          <h2 style={{ fontWeight: 700, color: INK, fontSize: 14 }}>Dépenses — {PERIOD_LABELS[period]}</h2>
        </div>
        {periodExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10" style={{ color: INK_SOFT }}>
            <p style={{ fontSize: 13 }}>Aucune dépense saisie sur cette période.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: PAPER, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                {["Date", "Libellé", "Montant", ""].map((h) => <th key={h} className="text-left px-5 py-3" style={monoLabel}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {periodExpenses.map((e) => (
                <tr key={e.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}>
                  <td className="px-5 py-3.5" style={{ color: INK_SOFT, fontSize: 13 }}>{formatDate(e.expense_date)}</td>
                  <td className="px-5 py-3.5" style={{ color: INK, fontSize: 13, fontWeight: 600 }}>{e.label}</td>
                  <td className="px-5 py-3.5" style={{ color: "#96123B", fontWeight: 700, fontSize: 13 }}>-{formatCurrency(e.amount)}</td>
                  <td className="px-5 py-3.5"><button onClick={() => deleteExpense(e.id)} style={{ color: "#B79AA4", background: "none", border: "none", cursor: "pointer" }}><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddExpense && <AddExpenseModal onClose={() => setShowAddExpense(false)} onAdded={load} />}
    </div>
  );
}
