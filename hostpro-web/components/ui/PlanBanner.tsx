"use client";
import Link from "next/link";
import { Clock, Lock, Eye } from "lucide-react";

/**
 * Bandeau d'état de l'abonnement, affiché en haut de l'espace client :
 * - compte de démonstration : consultation seule ;
 * - essai gratuit : jours restants ;
 * - essai / abonnement terminé : lecture seule, choisir une offre.
 */
export function PlanBanner({ plan, trialEnd, isDemo }: { plan?: string; trialEnd?: string | null; isDemo?: boolean }) {
  let tone: "info" | "warn" | "lock" | null = null;
  let icon = Clock;
  let text = "";
  let cta = { href: "/settings/billing", label: "Choisir une offre" };

  if (isDemo) {
    tone = "info"; icon = Eye;
    text = "Compte de démonstration : vous pouvez tout explorer, mais pas modifier les données.";
    cta = { href: "/register", label: "Créer mon compte" };
  } else if (plan === "expired") {
    tone = "lock"; icon = Lock;
    text = "Votre essai est terminé. Vos données restent consultables : choisissez une offre pour continuer à les modifier.";
  } else if (plan === "trial" && trialEnd) {
    const days = Math.max(0, Math.ceil((new Date(trialEnd).getTime() - Date.now()) / 86_400_000));
    tone = days <= 3 ? "warn" : "info";
    text = days === 0
      ? "Dernier jour de votre essai gratuit."
      : `Essai gratuit : ${days} jour${days > 1 ? "s" : ""} restant${days > 1 ? "s" : ""}.`;
  }

  if (!tone) return null;
  const Icon = icon;
  const colors = {
    info: { bg: "#FBEEF2", border: "#F2D3DE", color: "#96123B" },
    warn: { bg: "rgba(240,202,108,.18)", border: "rgba(212,162,60,.35)", color: "#7A5312" },
    lock: { bg: "#2A0E1B", border: "#2A0E1B", color: "#FFF8F3" },
  }[tone];

  return (
    <div role="status" style={{
      display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      background: colors.bg, borderBottom: `1px solid ${colors.border}`,
      padding: "10px 20px", fontSize: 13, color: colors.color,
    }}>
      <Icon size={16} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 200 }}>{text}</span>
      <Link href={cta.href} style={{
        fontWeight: 700, fontSize: 13, textDecoration: "none", padding: "6px 14px", borderRadius: 999,
        color: "#fff", background: "linear-gradient(120deg, #E9C46A 0%, #D4A23C 40%, #B8862B 70%, #D9AE4E 100%)",
        textShadow: "0 1px 2px rgba(92,10,34,.35)", whiteSpace: "nowrap",
      }}>{cta.label}</Link>
    </div>
  );
}
