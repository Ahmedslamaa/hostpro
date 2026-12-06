"use client";
import { useState } from "react";
import { MailWarning, X, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

/**
 * Bannière NON bloquante affichée aux utilisateurs dont l'email n'est pas
 * encore vérifié. On ne verrouille pas l'accès (pour ne pas enfermer les
 * comptes de démonstration existants), mais on incite fortement à confirmer.
 */
export function VerifyEmailBanner({ visible }: { visible: boolean }) {
  const [dismissed, setDismissed] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (!visible || dismissed) return null;

  const resend = async () => {
    setState("sending");
    try {
      const res = await api.post("/auth/resend-verification");
      setState(res.data?.status === "already_verified" ? "sent" : "sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      background: "rgba(183,121,31,0.10)",
      borderBottom: "1px solid rgba(183,121,31,0.25)",
      padding: "10px 20px", fontSize: 13, color: "#7A5312",
    }}>
      <MailWarning size={16} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <strong>Vérifiez votre adresse email</strong> — un lien de confirmation vous a été envoyé.
      </span>

      {state === "sent" ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#276749", fontWeight: 600 }}>
          <CheckCircle2 size={15} /> Email envoyé
        </span>
      ) : (
        <button
          onClick={resend}
          disabled={state === "sending"}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "#7A5312", color: "white", border: "none",
            borderRadius: 8, padding: "6px 12px", fontSize: 12, fontWeight: 700,
            cursor: state === "sending" ? "not-allowed" : "pointer",
            opacity: state === "sending" ? 0.6 : 1,
          }}
        >
          {state === "sending" && <Loader2 size={13} className="animate-spin" />}
          {state === "error" ? "Réessayer" : "Renvoyer l'email"}
        </button>
      )}

      <button
        onClick={() => setDismissed(true)}
        aria-label="Fermer"
        style={{ background: "none", border: "none", cursor: "pointer", color: "#7A5312", display: "flex", padding: 4 }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
