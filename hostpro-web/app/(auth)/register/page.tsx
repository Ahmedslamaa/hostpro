"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Turnstile } from "@/components/ui/Turnstile";
import { AuthShell, AuthChecklist, GoogleIcon } from "@/components/auth/AuthShell";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";


const CHECKLIST = [
  "14 jours d'essai gratuit",
  "Sans carte bancaire",
  "Prêt en 10 minutes",
  "Sans engagement",
];

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
    tenant_name: "",
    tenant_slug: "",
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  // Reflète les règles réelles de validation du mot de passe (12+ car., maj, min, chiffre+symbole)
  const strength = [
    form.password.length >= 12,
    /[A-Z]/.test(form.password),
    /[a-z]/.test(form.password),
    /[0-9]/.test(form.password) && /[^A-Za-z0-9]/.test(form.password),
  ].filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      setError("Veuillez accepter les CGU et la politique de confidentialité.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const full_name = `${firstName} ${lastName}`.trim();
      const res = await authApi.register({ ...form, full_name, captcha_token: captchaToken });
      const { user, tenant_id } = res.data;
      setAuth(user, undefined, undefined, tenant_id || "");
      router.replace("/onboarding");
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.detail || "Erreur lors de la création du compte");
    } finally {
      setLoading(false);
    }
  };

  const strengthLabel = ["Trop faible", "Faible", "Moyen", "Bon", "Excellent"][strength];

  return (
    <AuthShell
      eyebrow="Essai gratuit · 14 jours"
      title={<>Votre saison, <em>sous contrôle</em>.</>}
      lead="Réservations, messages, ménages et revenus de tous vos logements réunis dans un seul espace."
      aside={<AuthChecklist items={CHECKLIST} />}
      switchText="Déjà inscrit ?"
      switchLabel="Se connecter"
      switchHref="/login"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h1 className="au-title">Créez votre espace</h1>
        <p className="au-sub">Quelques informations et vous accédez à votre tableau de bord.</p>
      </div>

      {error && (
        <div className="au-alert" role="alert" style={{ background: "#FDF2F5", border: "1px solid rgba(197,25,80,.25)", color: "#96123B" }}>
          {error}
        </div>
      )}

      <a href="/api/v1/auth/google?next=/onboarding" className="au-google">
        <GoogleIcon />
        S&apos;inscrire avec Google
      </a>

      <div className="au-divider">ou avec votre e-mail</div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="au-row" style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            <label htmlFor="reg-first" className="au-label">Prénom</label>
            <div className="au-field">
              <input id="reg-first" required autoComplete="given-name" placeholder="Sarah" value={firstName}
                onChange={(e) => setFirstName(e.target.value)} />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            <label htmlFor="reg-last" className="au-label">Nom</label>
            <div className="au-field">
              <input id="reg-last" required autoComplete="family-name" placeholder="Meyer" value={lastName}
                onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label htmlFor="reg-email" className="au-label">Adresse e-mail professionnelle</label>
          <div className="au-field">
            <Mail size={18} color="#B79AA4" aria-hidden="true" />
            <input
              id="reg-email" type="email" required autoComplete="email" placeholder="vous@exemple.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label htmlFor="reg-password" className="au-label">Mot de passe</label>
          <div className="au-field">
            <Lock size={18} color="#B79AA4" aria-hidden="true" />
            <input
              id="reg-password" type={showPassword ? "text" : "password"} required autoComplete="new-password"
              placeholder="12 caractères minimum"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button" onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              style={{ background: "none", border: "none", padding: 4, cursor: "pointer", color: "#A88C96", display: "flex" }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{
                flex: 1, height: 4, borderRadius: 999, transition: "background .25s ease",
                background: i < strength ? (strength >= 4 ? "#E0B24E" : "#C51950") : "#F1E4E8",
              }} />
            ))}
          </div>
          <span style={{ fontSize: 12, color: "#7A5E69" }}>
            {form.password ? <><strong style={{ color: "#2A0E1B", fontWeight: 600 }}>{strengthLabel}</strong> · </> : null}
            12 caractères min. · majuscule, minuscule, chiffre et symbole
          </span>
        </div>

        {/* Nom de structure : personnalise le nom et l'URL de l'espace ; sinon déduits par le serveur. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label htmlFor="reg-tenant" className="au-label">
            Nom de votre structure <span style={{ color: "#A88C96", fontWeight: 400 }}>(optionnel)</span>
          </label>
          <div className="au-field">
            <input
              id="reg-tenant" autoComplete="organization" placeholder="Ma conciergerie" value={form.tenant_name}
              onChange={(e) => setForm({ ...form, tenant_name: e.target.value, tenant_slug: generateSlug(e.target.value) })}
            />
          </div>
        </div>
        {form.tenant_name && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label htmlFor="reg-slug" className="au-label">Identifiant URL</label>
            <div className="au-field" style={{ paddingLeft: 0, overflow: "hidden" }}>
              <span style={{ alignSelf: "stretch", display: "flex", alignItems: "center", background: "#FFF8F3", padding: "0 14px", color: "#7A5E69", fontSize: 14, borderRight: "1px solid #EFE3E6", whiteSpace: "nowrap" }}>
                hostpro.fr/
              </span>
              <input
                id="reg-slug" value={form.tenant_slug}
                onChange={(e) => setForm({ ...form, tenant_slug: e.target.value })}
              />
            </div>
          </div>
        )}

        <Turnstile onVerify={setCaptchaToken} />

        <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
          <input
            type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)}
            style={{ width: 18, height: 18, marginTop: 2, accentColor: "#C51950", flexShrink: 0, cursor: "pointer" }}
          />
          <span style={{ fontSize: 14, color: "#6B4F5B", lineHeight: 1.45 }}>
            J&apos;accepte les{" "}
            <Link href="/cgu" target="_blank" style={{ color: "#C51950", fontWeight: 600, textDecoration: "none" }}>CGU</Link> et la{" "}
            <Link href="/privacy" target="_blank" style={{ color: "#C51950", fontWeight: 600, textDecoration: "none" }}>
              politique de confidentialité
            </Link>
          </span>
        </label>

        <button
          type="submit" disabled={loading}
          className="hp-btn hp-btn-primary hp-btn-lg"
          style={{ width: "100%", opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Création en cours…" : "Commencer l'essai gratuit"}
        </button>
        <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: "#A88C96" }}>
          14 jours d&apos;essai · Sans carte bancaire · Sans engagement
        </p>
      </form>
    </AuthShell>
  );
}
