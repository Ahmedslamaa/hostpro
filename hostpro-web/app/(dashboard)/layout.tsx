"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { ToastContainer } from "@/components/ui/Toast";
import {
  Bell, AlertTriangle, CheckCircle2, XCircle,
  LogOut, User, Settings, ChevronDown,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { VerifyEmailBanner } from "@/components/ui/VerifyEmailBanner";
import { PlanBanner } from "@/components/ui/PlanBanner";
import { SupportBot } from "@/components/support/SupportBot";
import { cn } from "@/lib/utils";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/properties": "Propriétés",
  "/reservations": "Réservations",
  "/calendar": "Calendrier",
  "/tasks": "Tâches",
  "/messages": "Messages",
  "/analytics": "Analytics",
  "/accounting": "Comptabilité",
  "/compliance": "Conformité",
  "/automation": "Automatisations",
  "/team": "Équipe",
  "/assistant": "Assistant IA",
  "/pricing": "Tarification IA",
  "/channel-manager": "Channel Manager",
  "/integrations": "Intégrations",
  "/settings": "Paramètres",
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  for (const [key, title] of Object.entries(PAGE_TITLES)) {
    if (key !== "/" && pathname.startsWith(key + "/")) return title;
  }
  return "HOST PRO";
}

function initials(name?: string | null, email?: string) {
  if (name) return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  return (email?.[0] || "U").toUpperCase();
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, setAuth, logout } = useAuthStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [readNotifs, setReadNotifs] = useState<Set<string>>(new Set());
  const [alerts, setAlerts] = useState<any[]>([]);
  const [emailVerified, setEmailVerified] = useState(true); // optimiste : pas de flash de bannière
  const [account, setAccount] = useState<{ plan?: string; trial_end?: string | null; is_demo?: boolean }>({});

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    // La protection réelle de la route est assurée par le middleware (cookie
    // httpOnly). Ici on vérifie/hydrate la session côté serveur : si le cookie
    // est absent ou expiré, /auth/me renvoie 401 → redirection vers le login.
    let cancelled = false;
    import("@/lib/api").then(({ api }) =>
      api
        .get("/auth/me")
        .then((r) => {
          if (!cancelled) {
            setAuth(r.data, undefined, undefined, r.data.tenant_id);
            setEmailVerified(r.data.email_verified !== false);
            setAccount({ plan: r.data.plan, trial_end: r.data.trial_end, is_demo: r.data.is_demo });
          }
        })
        .catch(() => {
          if (!cancelled) router.replace("/login");
        })
    );
    return () => {
      cancelled = true;
    };
  }, [router, setAuth]);

  useEffect(() => {
    fetch("/api/v1/dashboard/alerts")
      .then(r => r.json())
      .then(d => setAlerts(Array.isArray(d) ? d : []))
      .catch(() => setAlerts([]));
  }, []);

  const pageTitle = getPageTitle(pathname);
  const unreadCount = alerts.length - readNotifs.size;

  const handleLogout = () => {
    logout(); // révoque la session serveur + efface les cookies httpOnly
    router.replace("/login");
  };

  const markAllRead = () =>
    setReadNotifs(new Set<string>(alerts.map((_, i) => String(i))));

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  // Command palette keyboard shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); }
      if (e.key === "Escape") { setSearchOpen(false); setSearchQ(""); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);


  const searchItems = Object.entries(PAGE_TITLES).map(([href, label]) => ({ href, label }));
  const filteredItems = searchItems.filter(i => i.label.toLowerCase().includes(searchQ.toLowerCase()));

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#FAF6F7", fontFamily: "var(--font-body)" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", minWidth: 0 }}>

        {/* ── Top header ──────────────────────────────────────────── */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media (max-width: 640px) {
            .dashboard-header { padding: 14px 16px !important; gap: 8px !important; }
            .header-right-icons { gap: 6px !important; }
            .header-search-label, .header-search-kbd { display: none !important; }
            .header-search { max-width: 40px !important; flex: 0 0 auto !important; padding: 10px !important; justify-content: center !important; }
            .header-action-btn { display: none !important; }
            .page-icon-box { display: none !important; }
            .page-title-text { max-width: 96px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: inline-block; font-size: 17px !important; }
          }
        ` }} />
        <header className="dashboard-header" style={{
          padding: "20px 36px",
          borderBottom: "1px solid #EFE3E6",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20,
          position: "sticky", top: 0, zIndex: 30,
        }}>
          {/* Left: page identity */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <MobileMenu />
            <div>
              <span className="page-title-text" style={{ fontSize: 24, fontWeight: 600, color: "#2A0E1B", letterSpacing: "-0.02em" }}>{pageTitle}</span>
            </div>
          </div>

          {/* Center: search bar */}
          <button
            onClick={() => setSearchOpen(true)}
            className="header-search"
            style={{
              display: "flex", alignItems: "center", gap: 12,
              background: "#fff", border: "1px solid #EFE3E6", borderRadius: 999, padding: "11px 20px",
              fontSize: 15, color: "#B79AA4",
              flex: 1, maxWidth: 340, cursor: "pointer",
              fontFamily: "var(--font-body)",
            }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8A6B76" strokeWidth="2" style={{ flexShrink: 0 }}>
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" />
            </svg>
            <span className="header-search-label" style={{ flex: 1, textAlign: "left" }}>Rechercher un bien, un voyageur…</span>
            <span className="header-search-kbd" style={{ fontSize: 11, padding: "2px 7px", background: "rgba(0,0,0,0.05)", borderRadius: 999, color: "#8A6B76" }}>⌘K</span>
          </button>

          <div className="header-right-icons" style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {/* ── Notifications bell ── */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
                style={{
                  width: 44, height: 44, borderRadius: 999,
                  background: "#fff", border: "1px solid #EFE3E6",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#5C0A22", position: "relative",
                }}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{
                    position: "absolute", top: 8, right: 9,
                    width: 8, height: 8, borderRadius: 99, background: "#E8265E",
                  }} />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-14 w-80 bg-white rounded-2xl shadow-lg overflow-hidden z-50" style={{ border: "1px solid #F0E2E5", boxShadow: "0 20px 50px rgba(92,10,34,.18)" }}>
                  <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid #F0E2E5", background: "#FBEEF2" }}>
                    <span className="font-semibold text-sm" style={{ color: "#2A0E1B" }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs font-medium transition-colors" style={{ color: "#C51950" }}>
                        Tout marquer lu
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: "#F7EDEF" }}>
                    {alerts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8" style={{ color: "#8A6B76" }}>
                        <CheckCircle2 size={28} style={{ color: "#EEDDE0", marginBottom: 8 }} />
                        <p className="text-sm">Aucune notification</p>
                      </div>
                    ) : (
                      alerts.map((alert, i) => {
                        const isRead = readNotifs.has(String(i));
                        const dotColor =
                          alert.severity === "critical" ? "#E8265E"
                          : alert.severity === "warning" ? "#E8A013"
                          : "#2F6FEB";
                        return (
                          <div
                            key={i}
                            onClick={() => setReadNotifs((s) => { const n = new Set(Array.from(s)); n.add(String(i)); return n; })}
                            className={`px-4 py-3 cursor-pointer transition-colors duration-150 ${isRead ? "opacity-50" : ""}`}
                            style={{ background: "transparent" }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#FBEEF2")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                          >
                            <div className="flex items-start gap-2.5">
                              <span style={{ width: 8, height: 8, borderRadius: 99, marginTop: 6, flexShrink: 0, background: dotColor }} />
                              <div>
                                <p className="text-xs font-semibold" style={{ color: "#2A0E1B" }}>{alert.property_name}</p>
                                <p className="text-xs mt-0.5 leading-snug" style={{ color: "#8A6B76" }}>{alert.message}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="px-4 py-2.5" style={{ borderTop: "1px solid #F0E2E5", background: "#FBEEF2" }}>
                    <button
                      onClick={() => { router.push("/compliance"); setNotifOpen(false); }}
                      className="text-xs font-medium transition-colors"
                      style={{ color: "#C51950" }}
                    >
                      Voir toutes les alertes →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── + Action button ── */}
            <button
              onClick={() => router.push("/reservations/new")}
              className="header-action-btn hp-btn hp-btn-primary hp-btn-sm"
              style={{ padding: "11px 20px" }}
            >+<span className="header-action-label"> Nouvelle réservation</span></button>

            {/* ── Profile menu ── */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "5px 12px 5px 5px", borderRadius: 999,
                  background: "#fff", border: "1px solid #EFE3E6",
                  cursor: "pointer",
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 99,
                  background: "linear-gradient(135deg,#F0CA6C,#BE8A2F)",
                  color: "#5C0A22", display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700, fontSize: 12,
                }}>
                  {initials(user?.full_name, user?.email)}
                </div>
                <ChevronDown size={13} color="#8A6B76" style={{ transition: "transform 0.2s", transform: profileOpen ? "rotate(180deg)" : "rotate(0)" }} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 w-56 bg-white rounded-2xl overflow-hidden z-50" style={{ border: "1px solid #F0E2E5", boxShadow: "0 20px 50px rgba(92,10,34,.18)" }}>
                  <div className="px-4 py-3" style={{ borderBottom: "1px solid #F0E2E5", background: "#FBEEF2" }}>
                    <p className="text-sm font-semibold truncate" style={{ color: "#2A0E1B" }}>{user?.full_name || "Utilisateur"}</p>
                    <p className="text-xs truncate" style={{ color: "#8A6B76" }}>{user?.email}</p>
                  </div>

                  <div className="py-1">
                    <button onClick={() => { router.push("/settings"); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-150"
                      style={{ color: "#2A0E1B" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#FBEEF2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <User size={14} color="#8A6B76" /> Mon profil
                    </button>
                    <button onClick={() => { router.push("/settings/billing"); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-150"
                      style={{ color: "#2A0E1B" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#FBEEF2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <Settings size={14} color="#8A6B76" /> Paramètres
                    </button>
                  </div>

                  <div className="py-1" style={{ borderTop: "1px solid #F0E2E5" }}>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors duration-150"
                      style={{ color: "#E8265E" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#FBEEF2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <LogOut size={14} /> Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Bannière de vérification email (non bloquante) */}
        <PlanBanner plan={account.plan} trialEnd={account.trial_end} isDemo={account.is_demo} />
        <SupportBot loggedIn />
        <VerifyEmailBanner visible={!emailVerified && !account.is_demo} />

        {/* ── Page content ── */}
        <main className="hp-app flex-1 overflow-auto" style={{ padding: "0" }}>
          {children}
        </main>
      </div>

      {/* ── Command palette ── */}
      {searchOpen && (
        <div
          onClick={() => { setSearchOpen(false); setSearchQ(""); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(58,7,19,0.45)",
            backdropFilter: "blur(4px)", zIndex: 50,
            display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 80,
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{
            background: "white", width: 520, borderRadius: 18,
            boxShadow: "0 30px 60px -20px rgba(92,10,34,0.4)",
            overflow: "hidden",
          }}>
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Que cherchez-vous ?"
              style={{
                width: "100%", padding: "18px 22px",
                border: "none", outline: "none", fontSize: 15,
                borderBottom: "1px solid #F0E2E5",
                fontFamily: "var(--font-body)",
              }}
            />
            <div style={{ padding: 8, maxHeight: 320, overflow: "auto" }}>
              {filteredItems.map((it) => (
                <div
                  key={it.href}
                  onClick={() => { router.push(it.href); setSearchOpen(false); setSearchQ(""); }}
                  style={{ padding: "11px 14px", borderRadius: 999, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#FBEEF2")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: "#F0CA6C", flexShrink: 0 }} />
                  <span style={{ flex: 1, color: "#2A0E1B", fontWeight: 500 }}>{it.label}</span>
                  <span style={{ fontSize: 11, color: "#B79AA4" }}>Entrée</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Global toasts ── */}
      <ToastContainer />
    </div>
  );
}
