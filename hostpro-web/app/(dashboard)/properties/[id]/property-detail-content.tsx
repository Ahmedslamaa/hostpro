"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { propertiesApi } from "@/lib/api";
import { Property } from "@/types";
import { formatCurrency, propertyTypeLabel } from "@/lib/utils";
import {
  ArrowLeft, Home, MapPin, Users, BedDouble, Bath,
  Star, TrendingUp, Calendar, CheckSquare, Shield,
} from "lucide-react";

const TABS = [
  { id: "apercu", label: "Aperçu", icon: Home },
  { id: "reservations", label: "Réservations", icon: Calendar },
  { id: "taches", label: "Tâches", icon: CheckSquare },
  { id: "conformite", label: "Conformité", icon: Shield },
];

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  active: { label: "Actif", className: "bg-green-100 text-green-700" },
  inactive: { label: "Inactif", className: "bg-[#F5EAEC] text-[#8A6B76]" },
  maintenance: { label: "Maintenance", className: "bg-amber-100 text-amber-700" },
};

export function PropertyDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const [property, setProperty] = useState<Property | null>(null);
  const [reservations, setReservations] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("apercu");

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/properties/${id}`).then(r => r.json()).catch(() => null),
      fetch(`/api/v1/reservations?property_id=${id}&limit=200`).then(r => r.json()).catch(() => []),
      fetch(`/api/v1/tasks?property_id=${id}`).then(r => r.json()).catch(() => []),
    ]).then(([p, res, tsk]) => {
      setProperty(p as any);
      setReservations(Array.isArray(res) ? res.slice(0, 5) : []);
      setTasks(Array.isArray(tsk) ? tsk : []);
      setLoading(false);
    });
  }, [id]);

  // Derived data filtered by property
  const propReservations = reservations;
  const propTasks = tasks;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-[#F5EAEC] rounded-xl animate-pulse w-48" />
        <div className="h-64 bg-white rounded-2xl border border-[#F2DDDF] animate-pulse shadow-sm" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-[#F2DDDF] animate-pulse shadow-sm" />
          ))}
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="bg-white rounded-2xl border border-[#F2DDDF] flex flex-col items-center justify-center py-24 shadow-sm">
        <Home size={40} className="text-[#F2DDDF] mb-4" />
        <h3 className="font-semibold text-[#2A0E1B] mb-2">Propriété introuvable</h3>
        <button
          onClick={() => router.back()}
          className="text-[#C51950] font-medium hover:underline text-sm mt-2"
        >
          Retour à la liste
        </button>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[property.status] || STATUS_CONFIG.inactive;

  return (
    <div>
      {/* Back + header */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[#8A6B76] hover:text-[#2A0E1B] transition-colors text-sm font-medium mb-4"
      >
        <ArrowLeft size={16} /> Retour aux propriétés
      </button>

      {/* Hero section */}
      <div className="bg-white rounded-2xl border border-[#F2DDDF] shadow-sm overflow-hidden mb-6">
        {/* Image */}
        <div className="h-56 bg-[#F5EAEC] relative flex items-center justify-center">
          {property.photos?.[0] ? (
            <Image
              src={property.photos[0].url}
              alt={property.name}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
              priority
            />
          ) : (
            <Home size={48} className="text-[#F2DDDF]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">{property.name}</h1>
              {property.city && (
                <div className="flex items-center gap-1 text-white/80 text-sm">
                  <MapPin size={13} />
                  {property.address || property.city}
                </div>
              )}
            </div>
            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${statusCfg.className}`}>
              {statusCfg.label}
            </span>
          </div>
        </div>

        {/* Quick info row */}
        <div className="px-6 py-4 flex items-center gap-6 border-t border-[#F2DDDF]">
          <span className="text-xs bg-[#F5EAEC] text-[#8A6B76] px-3 py-1.5 rounded-full font-medium">
            {propertyTypeLabel(property.property_type)}
          </span>
          {property.bedrooms && (
            <div className="flex items-center gap-1.5 text-sm text-[#8A6B76]">
              <BedDouble size={16} className="text-[#C51950]" />
              {property.bedrooms} chambre{property.bedrooms > 1 ? "s" : ""}
            </div>
          )}
          {property.bathrooms && (
            <div className="flex items-center gap-1.5 text-sm text-[#8A6B76]">
              <Bath size={16} className="text-[#C51950]" />
              {property.bathrooms} salle{property.bathrooms > 1 ? "s" : ""} de bain
            </div>
          )}
          {property.max_guests && (
            <div className="flex items-center gap-1.5 text-sm text-[#8A6B76]">
              <Users size={16} className="text-[#C51950]" />
              {property.max_guests} personnes max.
            </div>
          )}
          {property.base_price_night && (
            <div className="ml-auto text-[#C51950] font-bold">
              {formatCurrency(property.base_price_night)}
              <span className="text-[#8A6B76] text-sm font-normal"> / nuit</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Nuitées (mois)", value: "—", icon: Calendar },
          { label: "Revenus (mois)", value: "—", icon: TrendingUp },
          { label: "Taux d'occupation", value: "—", icon: Star },
          { label: "Tâches en attente", value: "—", icon: CheckSquare },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#F2DDDF] p-5 shadow-sm">
            <div className="w-10 h-10 bg-[#C51950]/10 rounded-xl flex items-center justify-center mb-3">
              <stat.icon size={18} className="text-[#C51950]" />
            </div>
            <div className="text-2xl font-bold text-[#2A0E1B]">{stat.value}</div>
            <div className="text-xs text-[#8A6B76] mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-white border border-[#F2DDDF] rounded-xl p-1 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id
                ? "bg-[#2A0E1B] text-white"
                : "text-[#8A6B76] hover:text-[#2A0E1B]"
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "apercu" && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#F2DDDF] p-6 shadow-sm">
            <h3 className="font-bold text-[#2A0E1B] mb-4">Réservations récentes</h3>
            {propReservations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-[#8A6B76]">
                <Calendar size={32} className="text-[#F2DDDF] mb-2" />
                <p className="text-sm">Aucune réservation récente</p>
              </div>
            ) : (
              <div className="space-y-2">
                {propReservations.map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between py-2 border-b border-[#F5EAEC] last:border-0">
                    <div>
                      <p className="text-sm font-semibold text-[#2A0E1B]">{r.guest_name}</p>
                      <p className="text-xs text-[#8A6B76]">{r.check_in}  {r.check_out}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                      r.status === "confirmed" ? "bg-green-100 text-green-700" :
                      r.status === "pending" ? "bg-amber-100 text-amber-700" :
                      "bg-[#F5EAEC] text-[#8A6B76]"
                    }`}>{r.status === "confirmed" ? "Confirmée" : r.status === "pending" ? "En attente" : r.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white rounded-2xl border border-[#F2DDDF] p-6 shadow-sm">
            <h3 className="font-bold text-[#2A0E1B] mb-4">Tâches à venir</h3>
            {propTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-[#8A6B76]">
                <CheckSquare size={32} className="text-[#F2DDDF] mb-2" />
                <p className="text-sm">Aucune tâche planifiée</p>
              </div>
            ) : (
              <div className="space-y-2">
                {propTasks.map((t: any) => (
                  <div key={t.id} className="flex items-center justify-between py-2 border-b border-[#F5EAEC] last:border-0">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        t.priority === "urgent" ? "bg-red-500" :
                        t.priority === "high" ? "bg-amber-500" : "bg-green-500"
                      }`} />
                      <p className="text-sm text-[#2A0E1B]">{t.title}</p>
                    </div>
                    <span className="text-xs text-[#8A6B76]">{t.due_date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "reservations" && (
        <div className="bg-white rounded-2xl border border-[#F2DDDF] p-6 shadow-sm">
          <h3 className="font-bold text-[#2A0E1B] mb-4">Toutes les réservations</h3>
          {propReservations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#8A6B76]">
              <Calendar size={40} className="text-[#F2DDDF] mb-3" />
              <p className="font-medium text-[#2A0E1B]">Aucune réservation pour cette propriété</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#F2DDDF]">
                    {["Voyageur", "Arrivée", "Départ", "Nuits", "Montant", "Statut"].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-[#8A6B76] uppercase tracking-wide pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {propReservations.map((r: any) => (
                    <tr key={r.id} className="border-b border-[#F5EAEC] last:border-0">
                      <td className="py-3 pr-4 font-medium text-[#2A0E1B]">{r.guest_name}</td>
                      <td className="py-3 pr-4 text-[#8A6B76]">{r.check_in}</td>
                      <td className="py-3 pr-4 text-[#8A6B76]">{r.check_out}</td>
                      <td className="py-3 pr-4 text-[#8A6B76]">{r.nights}</td>
                      <td className="py-3 pr-4 font-semibold text-[#2A0E1B]">{r.total_price ? `${r.total_price.toLocaleString("fr-FR")}€` : "—"}</td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                          r.status === "confirmed" ? "bg-green-100 text-green-700" :
                          r.status === "pending" ? "bg-amber-100 text-amber-700" :
                          "bg-[#F5EAEC] text-[#8A6B76]"
                        }`}>{r.status === "confirmed" ? "Confirmée" : r.status === "pending" ? "En attente" : r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "taches" && (
        <div className="bg-white rounded-2xl border border-[#F2DDDF] p-6 shadow-sm">
          <h3 className="font-bold text-[#2A0E1B] mb-4">Tâches liées à cette propriété</h3>
          {propTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#8A6B76]">
              <CheckSquare size={40} className="text-[#F2DDDF] mb-3" />
              <p className="font-medium text-[#2A0E1B]">Aucune tâche pour cette propriété</p>
            </div>
          ) : (
            <div className="space-y-3">
              {propTasks.map((t: any) => (
                <div key={t.id} className="flex items-center justify-between p-4 bg-[#F5EAEC] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      t.status === "done" ? "bg-green-500" :
                      t.status === "in_progress" ? "bg-blue-500" : "bg-amber-500"
                    }`} />
                    <div>
                      <p className="text-sm font-semibold text-[#2A0E1B]">{t.title}</p>
                      <p className="text-xs text-[#8A6B76]">Assigné à {t.assigned_to} · Échéance {t.due_date}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                    t.priority === "urgent" ? "bg-red-100 text-red-700" :
                    t.priority === "high" ? "bg-amber-100 text-amber-700" :
                    "bg-[#F5EAEC] text-[#8A6B76] border border-[#F2DDDF]"
                  }`}>{t.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "conformite" && (
        <div className="bg-white rounded-2xl border border-[#F2DDDF] p-6 shadow-sm">
          <h3 className="font-bold text-[#2A0E1B] mb-4">Conformité de cette propriété</h3>
          <div className="flex flex-col items-center justify-center py-16 text-[#8A6B76]">
            <Shield size={40} className="text-[#F2DDDF] mb-3" />
            <p className="font-medium text-[#2A0E1B]">Aucune donnée de conformité</p>
          </div>
        </div>
      )}
    </div>
  );
}
