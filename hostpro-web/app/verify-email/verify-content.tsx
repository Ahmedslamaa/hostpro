"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";

type Status = "loading" | "verified" | "already" | "invalid" | "error";

const INK = "#2A0E1B";
const ROSE = "#96123B";
const PAPER = "#F5EAEC";

export function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState<Status>("loading");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // évite le double-appel en StrictMode
    ran.current = true;

    if (!token) {
      setStatus("invalid");
      return;
    }
    fetch("/api/v1/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setStatus("invalid");
          return;
        }
        setStatus(data.status === "already_verified" ? "already" : "verified");
      })
      .catch(() => setStatus("error"));
  }, [token]);

  const VIEWS: Record<Status, { icon: string; color: string; title: string; body: string }> = {
    loading: { icon: "…", color: "#8A6B76", title: "Vérification en cours", body: "Un instant, nous confirmons votre adresse email." },
    verified: { icon: "✓", color: "#276749", title: "Adresse vérifiée", body: "Votre compte est confirmé. Vous pouvez maintenant profiter de toutes les fonctionnalités de Host Pro." },
    already: { icon: "✓", color: "#276749", title: "Déjà vérifiée", body: "Cette adresse email a déjà été confirmée. Aucune action supplémentaire nécessaire." },
    invalid: { icon: "!", color: ROSE, title: "Lien invalide ou expiré", body: "Ce lien de vérification n'est plus valide. Connectez-vous et demandez un nouvel email depuis votre tableau de bord." },
    error: { icon: "!", color: ROSE, title: "Une erreur est survenue", body: "Impossible de vérifier votre adresse pour le moment. Réessayez dans quelques instants." },
  };

  const v = VIEWS[status];

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 0,
      background: PAPER, fontFamily: "var(--font-body)",
      color: INK, padding: 24,
    }}>
      <div style={{ marginBottom: 32 }}>
        <LogoMark as="link" href="/" variant="light" size="md" />
      </div>

      <div style={{
        width: "100%", maxWidth: 440, background: "white",
        borderRadius: 18, padding: "40px 36px", textAlign: "center",
        boxShadow: "0 24px 48px -20px rgba(0,0,0,0.18)",
        border: "1px solid rgba(0,0,0,0.05)",
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", margin: "0 auto 22px",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 30, fontWeight: 800, color: "white", background: v.color,
          animation: status === "loading" ? "pulse 1.4s ease-in-out infinite" : "none",
        }}>{v.icon}</div>

        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", margin: "0 0 10px" }}>
          {v.title}
        </h1>
        <p style={{ fontSize: 14, color: "#8A6B76", lineHeight: 1.55, margin: "0 0 28px" }}>
          {v.body}
        </p>

        {(status === "verified" || status === "already") && (
          <Link href="/dashboard" style={btn(INK)}>Accéder au tableau de bord →</Link>
        )}
        {(status === "invalid" || status === "error") && (
          <Link href="/login" style={btn(ROSE)}>Se connecter</Link>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `@keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }` }} />
    </div>
  );
}

function btn(bg: string): React.CSSProperties {
  return {
    display: "inline-block", background: bg, color: PAPER,
    padding: "13px 22px", borderRadius: 12, textDecoration: "none",
    fontWeight: 700, fontSize: 14,
  };
}
