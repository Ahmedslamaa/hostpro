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
      eyebrow="Espace hôte"
      title={<>Vos logements <em>vous attendent</em>.</>}
      lead="Réservations, messages et revenus : tout est exactement là où vous l'avez laissé."
      switchText="Pas encore de compte ?"
      switchLabel="Essai gratuit"
      switchHref="/register"
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .au-demo-box { border-radius: 16px; background: #FFF8F3; border: 1px solid #F3E4D2; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .au-demo-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 2px 10px; }
        .au-demo-head b { white-space: nowrap; font-size: 14px; font-weight: 600; color: #2A0E1B; }
        .au-demo-head span { font-size: 12.5px; color: #8A6B76; }
        .au-demo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .au-demo {
          cursor: pointer; font-family: inherit; height: 40px; border-radius: 999px;
          background: #fff; border: 1px solid #EBDCD3; color: #43222F; font-size: 14px; font-weight: 600;
          transition: border-color .2s ease, background .2s ease, color .2s ease;
        }
        .au-demo:hover { border-color: #C51950; color: #C51950; }
        .au-demo.is-active { background: #2A0E1B; border-color: #2A0E1B; color: #F0CA6C; }
      ` }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h1 className="au-title">Connexion</h1>
        <p className="au-sub">Heureux de vous revoir. Connectez-vous pour accéder à votre espace.</p>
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

      {/* ── Accès démo ── */}
      <div className="au-demo-box">
        <div className="au-demo-head">
          <b>Explorer une démo</b>
          <span>Compte de test, sans inscription</span>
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
                {plan.label}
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
