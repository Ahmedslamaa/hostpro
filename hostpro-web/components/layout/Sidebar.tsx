"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ForwardRefExoticComponent, type RefAttributes } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useSubscriptionStore } from "@/stores/subscriptionStore";
import { cn } from "@/lib/utils";
import type { PlanFeatures } from "@/lib/plans";
import { getPlan } from "@/lib/plans";
import { UpgradeModal } from "@/components/ui/UpgradeModal";
import {
  LayoutDashboard, Home, CalendarDays, Calendar,
  MessageSquare, Shield, Users, Settings, LogOut,
  TrendingUp, Zap, Sparkles, BarChart2, Receipt, Plug, GitMerge, Lock,
  CreditCard, type LucideProps,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact: boolean;
  badge?: string;
  /** Feature requise pour accéder — si absente du plan, affiche un verrou */
  feature?: keyof PlanFeatures;
};

const nav: { group: string; items: NavItem[] }[] = [
  {
    group: "Principal",
    items: [
      { href: "/dashboard",   label: "Tableau de bord", icon: LayoutDashboard, exact: true },
      { href: "/properties",  label: "Propriétés",       icon: Home,            exact: false },
    ],
  },
  {
    group: "Channel Manager",
    items: [
      { href: "/channel-manager", label: "Channel Manager",  icon: GitMerge,   exact: false },
      { href: "/reservations",    label: "Réservations",     icon: Calendar,   exact: false },
      { href: "/calendar",        label: "Calendrier unifié",icon: CalendarDays,exact: false },
      { href: "/pricing",         label: "Tarification IA",  icon: TrendingUp, exact: false, badge: "IA", feature: "ai_pricing" },
      { href: "/integrations",    label: "Intégrations",     icon: Plug,       exact: false },
    ],
  },
  {
    group: "Opérations",
    items: [
      { href: "/automation", label: "Automatisation", icon: Zap,          exact: false, feature: "automation" },
      { href: "/messages",   label: "Messages",        icon: MessageSquare,exact: false },
      { href: "/team",       label: "Équipe",           icon: Users,       exact: false },
      { href: "/assistant",  label: "Assistant IA",    icon: Sparkles,    exact: false, badge: "IA", feature: "ai_assistant" },
    ],
  },
  {
    group: "Gestion",
    items: [
      { href: "/analytics",  label: "Analytics",    icon: BarChart2, exact: false, feature: "advanced_analytics" },
      { href: "/accounting", label: "Comptabilité", icon: Receipt,   exact: false, feature: "accounting" },
      { href: "/compliance", label: "Conformité",   icon: Shield,    exact: false },
    ],
  },
  {
    group: "Compte",
    items: [
      { href: "/settings/billing", label: "Abonnement", icon: CreditCard, exact: false },
      { href: "/settings",         label: "Paramètres", icon: Settings,   exact: false },
    ],
  },
];

export function Sidebar({ mobile = false }: { mobile?: boolean } = {}) {
  const pathname  = usePathname();
  const router    = useRouter();
  const { user, logout } = useAuthStore();
  const { can, plan, isTrialing, loaded } = useSubscriptionStore();

  const [upgradeModal, setUpgradeModal] = useState<{ open: boolean; feature?: keyof PlanFeatures }>({ open: false });
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const initials = (name?: string | null, email?: string) => {
    if (name) return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    return (email?.[0] || "U").toUpperCase();
  };

  const planDef = getPlan(plan);

  return (
    <>
      {/* ── Barre latérale claire — refonte 2026 (blanc, accents bordeaux et or) ── */}
      <style dangerouslySetInnerHTML={{ __html: `
        .sb-link { display: flex; align-items: center; border-radius: 999px; text-decoration: none; font-size: 14.5px; color: #43222F; font-weight: 500; transition: background-color .26s ease, color .26s ease; }
        .sb-link:hover { background: #F7EEF0; color: #2A0E1B; }
        .sb-link.is-active { background: #FBEEF2; color: #96123B; font-weight: 600; }
        .sb-link .sb-icon { color: #8A6B76; transition: color .26s ease; }
        .sb-link:hover .sb-icon { color: #2A0E1B; }
        .sb-link.is-active .sb-icon { color: #C51950; }
        .sb-locked { color: #B79AA4 !important; }
        .sb-locked:hover { background: #FBF6F7 !important; }
      ` }} />
      <aside
        className={mobile ? "flex flex-col" : "hidden lg:flex flex-col"}
        style={{
          background: "#FFFFFF", color: "#2A0E1B",
          borderRight: "1px solid #EFE3E6",
          width: mobile ? "100%" : collapsed ? 76 : 256,
          minWidth: mobile ? 0 : collapsed ? 76 : 256,
          transition: "width 0.2s cubic-bezier(0.16,1,0.3,1), min-width 0.2s cubic-bezier(0.16,1,0.3,1)",
          overflow: "hidden",
          position: "sticky",
          top: 0,
          height: "100vh",
          flexShrink: 0,
          zIndex: 30,
          fontFamily: "var(--font-body)",
        }}>

        {/* Logo + bouton réduire */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
          padding: collapsed ? "20px 14px 16px" : "20px 16px 16px 20px",
        }}>
          {!collapsed && (
            <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <span style={{ padding: "6px 0", display: "inline-flex" }}><BrandLogo height={22} /></span>
            </Link>
          )}
          {!mobile && <button
            onClick={() => setCollapsed((c) => !c)}
            style={{
              width: 30, height: 30, borderRadius: 999,
              background: "#fff", border: "1px solid #EFE3E6",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              color: "#8A6B76", fontSize: 13, flexShrink: 0,
              marginLeft: collapsed ? "auto" : 0, marginRight: collapsed ? "auto" : 0,
            }}
            title={collapsed ? "Développer" : "Réduire"}
          >
            {collapsed ? "→" : "←"}
          </button>}
        </div>

        {/* Carte abonnement */}
        {!collapsed && (
          <div style={{ padding: "0 16px 14px" }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 12px", borderRadius: 16, fontSize: 12,
              background: "#FFF8F3", border: "1px solid #F3E4D2",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{
                  fontWeight: 700, padding: "3px 10px", borderRadius: 999, fontSize: 11,
                  color: "#5C0A22", background: "#F0CA6C",
                }}>
                  {loaded ? planDef.name.toUpperCase() : "…"}
                </span>
                {loaded && isTrialing() && <span style={{ fontWeight: 600, fontSize: 12, color: "#BE8A2F" }}>Essai</span>}
              </div>
              <button
                onClick={() => router.push("/settings/billing")}
                style={{ fontWeight: 600, fontSize: 12, color: "#C51950", background: "none", border: "none", cursor: "pointer" }}
              >
                Gérer
              </button>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto" style={{ padding: collapsed ? "4px 12px" : "4px 12px" }}>
          {nav.map(({ group, items }) => (
            <div key={group} style={{ marginBottom: 18 }}>
              {!collapsed && (
                <div style={{
                  padding: "0 14px", marginBottom: 6, fontSize: 11, fontWeight: 600,
                  letterSpacing: "0.08em", textTransform: "uppercase", color: "#B79AA4",
                }}>
                  {group}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {items.map(({ href, label, icon: Icon, exact, badge, feature }) => {
                  const isActive = exact ? pathname === href : (pathname === href || pathname.startsWith(href + "/"));
                  const isLocked = !!feature && !can(feature);
                  const itemStyle: React.CSSProperties = {
                    gap: collapsed ? 0 : 12, padding: collapsed ? 11 : "10px 14px",
                    justifyContent: collapsed ? "center" : "flex-start",
                  };

                  if (isLocked) {
                    return (
                      <button
                        key={href}
                        onClick={() => setUpgradeModal({ open: true, feature })}
                        title={collapsed ? label : undefined}
                        className="sb-link sb-locked w-full"
                        style={{ ...itemStyle, background: "transparent", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                      >
                        <Icon size={18} className="sb-icon" style={{ flexShrink: 0, opacity: 0.7 }} />
                        {!collapsed && <span style={{ flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>}
                        {!collapsed && <Lock size={13} style={{ flexShrink: 0, opacity: 0.6 }} />}
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={href}
                      href={href}
                      title={collapsed ? label : undefined}
                      className={`sb-link${isActive ? " is-active" : ""}`}
                      style={itemStyle}
                    >
                      <Icon size={18} className="sb-icon" style={{ flexShrink: 0 }} />
                      {!collapsed && <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>}
                      {!collapsed && badge && (
                        <span style={{
                          fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999,
                          color: "#5C0A22", background: "#F0CA6C",
                        }}>
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Utilisateur */}
        <div style={{ padding: collapsed ? "12px" : "12px 16px 16px", borderTop: "1px solid #EFE3E6" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? 6 : "8px 6px",
            justifyContent: collapsed ? "center" : "flex-start",
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
              background: "#2A0E1B", color: "#F0CA6C",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 14,
            }}>
              {initials(user?.full_name, user?.email)}
            </div>
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#2A0E1B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user?.full_name || "Utilisateur"}
                </div>
                <div style={{ fontSize: 12, color: "#8A6B76", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user?.email || "Gestionnaire"}
                </div>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={handleLogout}
                title="Déconnexion"
                style={{
                  width: 32, height: 32, borderRadius: 999, background: "none", border: "1px solid #EFE3E6", cursor: "pointer",
                  color: "#8A6B76", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      </aside>

      <UpgradeModal
        open={upgradeModal.open}
        onClose={() => setUpgradeModal({ open: false })}
        feature={upgradeModal.feature}
      />
    </>
  );
}
