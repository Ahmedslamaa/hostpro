"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Turnstile } from "@/components/ui/Turnstile";
import { AuthShell, GoogleIcon } from "@/components/auth/AuthShell";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

const DEMO_PLANS = [
  {
    id:       "starter",
    label:    "Starter",
    tagline:  "1–3 logements",
    features: ["Calendrier & réservations", "Messages unifiés", "1 utilisateur"],
    email:    "demo.starter@hostpro.fr",
    password: "Demo1234!",
  },
  {
    id:       "pro",
    label:    "Pro",
    tagline:  "4–20 logements",
    features: ["Tout Starter +", "AI Assistant", "5 utilisateurs", "Analytics"],
    email:    "demo.pro@hostpro.fr",
    password: "Demo1234!",
  },
  {
    id:       "enterprise",
    label:    "Enterprise",
    tagline:  "20+ logements",
    features: ["Tout Pro +", "API access", "Utilisateurs illimités", "Support dédié"],
    email:    "demo.enterprise@hostpro.fr",
    password: "Demo1234!",
  },
] as const;

// Fallback : compte démo générique
const DEMO_EMAIL = "demo@hostpro.fr";
const DEMO_PASS  = "Demo1234!";


export function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [activePlan, setActivePlan] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const demo = searchParams.get("demo");
    if (demo === "true") {
      setShowDemo(true);
      setForm({ email: DEMO_EMAIL, password: DEMO_PASS });
    }
    // ?plan=pro préselectionne directement un plan
    const planParam = searchParams.get("plan");
    if (planParam) {
      const found = DEMO_PLANS.find((p) => p.id === planParam);
      if (found) {
        setShowDemo(true);
        setActivePlan(found.id);
        setForm({ email: found.email, password: found.password });
      }
    }
  }, [searchParams]);

  const selectPlan = (plan: typeof DEMO_PLANS[number]) => {
    setActivePlan(plan.id);
    setShowDemo(true);
    setForm({ email: plan.email, password: plan.password });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authApi.login({ ...form, captcha_token: captchaToken });
      const { user, tenant_id } = res.data;
      setAuth(user, undefined, undefined, tenant_id || "");
      router.replace("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.detail || "Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Espace propriétaire"
      title={<>Ravis de vous <span className="au-mark">revoir</span>.</>}
      lead="Retrouvez vos logements, vos réservations et vos performances au même endroit."
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .au-demo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .au-demo {
          text-align: left; cursor: pointer; font-family: inherit; position: relative;
          background: #fff; border: 1px solid #EFE3E6; border-radius: 16px; padding: 14px 12px 12px;
          display: flex; flex-direction: column; gap: 4px;
          transition: border-color .2s ease, background .2s ease, transform .2s ease, box-shadow .2s ease;
        }
        .au-demo:hover { border-color: #DDBFC9; transform: translateY(-2px); box-shadow: 0 10px 24px -16px rgba(92,10,34,.35); }
        .au-demo.is-active { border-color: #C51950; background: #FBEEF2; }
        .au-demo-tag {
          margin-top: 8px; align-self: flex-start; font-size: 12px; font-weight: 600;
          padding: 4px 12px; border-radius: 999px; background: #FBEEF2; color: #96123B;
        }
        .au-demo.is-active .au-demo-tag { background: #C51950; color: #fff; }
        @media (max-width: 480px) {
          .au-demo-grid { grid-template-columns: 1fr; }
          .au-demo { flex-direction: row; align-items: center; gap: 10px; flex-wrap: wrap; }
          .au-demo ul { display: none; }
          .au-demo-tag { margin: 0 0 0 auto; }
        }
      ` }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h1 className="au-title">Connexion</h1>
        <p className="au-sub">
          Pas encore de compte ? <Link href="/register">Essai gratuit de 14 jours</Link>
        </p>
      </div>

      {showDemo && (
        <div className="au-alert" style={{ background: "#FFF6E3", border: "1px solid rgba(240,202,108,.7)" }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".06em", color: "#9A6B1E", textTransform: "uppercase" }}>
            Mode démo — identifiants pré-remplis
          </div>
          <div style={{ fontSize: 13, color: "#6B4F5B", marginTop: 4 }}>
            Cliquez simplement sur « Se connecter ».
          </div>
        </div>
      )}

      {error && (
        <div className="au-alert" role="alert" style={{ background: "#FDF2F5", border: "1px solid rgba(197,25,80,.25)", color: "#96123B" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label htmlFor="login-email" className="au-label">Adresse e-mail</label>
          <div className="au-field">
            <Mail size={18} color="#B79AA4" aria-hidden="true" />
            <input
              id="login-email" type="email" required autoComplete="email" placeholder="vous@exemple.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label htmlFor="login-password" className="au-label">Mot de passe</label>
          </div>
          <div className="au-field">
            <Lock size={18} color="#B79AA4" aria-hidden="true" />
            <input
              id="login-password" type={showPassword ? "text" : "password"} required autoComplete="current-password"
              placeholder="Votre mot de passe"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button" onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              style={{ background: "none", border: "none", padding: 4, cursor: "pointer", color: "#A88C96", display: "flex" }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <Turnstile onVerify={setCaptchaToken} />

        <button
          type="submit" disabled={loading}
          className="hp-btn hp-btn-primary hp-btn-lg"
          style={{ width: "100%", opacity: loading ? 0.7 : 1, marginTop: 4 }}
        >
          {loading ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <div className="au-divider">ou</div>

      <a href="/api/v1/auth/google" className="au-google">
        <GoogleIcon />
        Continuer avec Google
      </a>

      {/* ── Accès démo par abonnement ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 6 }}>
        <div className="au-divider" style={{ fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", fontSize: 12 }}>
          Tester une démo
        </div>
        <div className="au-demo-grid">
          {DEMO_PLANS.map((plan) => {
            const isActive = activePlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => selectPlan(plan)}
                className={`au-demo${isActive ? " is-active" : ""}`}
                aria-pressed={isActive}
              >
                <span style={{ fontSize: 15, fontWeight: 600, color: "#2A0E1B" }}>{plan.label}</span>
                <span style={{ fontSize: 12, color: "#7A5E69" }}>{plan.tagline}</span>
                <ul style={{ listStyle: "none", margin: "6px 0 0", padding: 0 }}>
                  {plan.features.map((f) => (
                    <li key={f} style={{ fontSize: 11, color: "#7A5E69", lineHeight: 1.6 }}>{f}</li>
                  ))}
                </ul>
                <span className="au-demo-tag">{isActive ? "✓ Choisi" : "Tester"}</span>
              </button>
            );
          })}
        </div>

        {showDemo && activePlan && (
          <button
            type="button"
            onClick={() => { setActivePlan(null); setShowDemo(false); setForm({ email: "", password: "" }); }}
            style={{ alignSelf: "center", background: "none", border: "none", cursor: "pointer", color: "#7A5E69", fontSize: 13, fontFamily: "inherit", textDecoration: "underline" }}
          >
            Quitter le mode démo
          </button>
        )}
      </div>
    </AuthShell>
  );
}
