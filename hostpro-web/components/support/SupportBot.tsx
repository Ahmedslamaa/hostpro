"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MessageCircle, X, Send, ArrowLeft, Star, AlertCircle, HelpCircle, ChevronRight, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { CATEGORIES, FAQ, searchFaq, type FaqItem } from "./faq";

type Msg =
  | { from: "bot"; text: string; link?: FaqItem["link"]; suggestions?: FaqItem[] }
  | { from: "user"; text: string };
type View = "chat" | "complaint" | "review" | "done";

const CSS = `
  .sb-fab { position: fixed; right: 22px; bottom: 22px; z-index: 900; width: 58px; height: 58px; border-radius: 50%; border: 0; cursor: pointer; color: #fff;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%);
    box-shadow: 0 16px 34px -12px rgba(150,18,59,.8), inset 0 1px 0 rgba(255,255,255,.2); transition: transform .2s ease; }
  .sb-fab:hover { transform: translateY(-2px) scale(1.03); }
  .sb-fab-dot { position: absolute; top: 4px; right: 4px; width: 12px; height: 12px; border-radius: 50%; background: #F0CA6C; border: 2px solid #fff; }
  .sb-hint { position: fixed; right: 90px; bottom: 34px; z-index: 900; background: #fff; color: #2A0E1B; font-size: 13.5px; font-weight: 600;
    padding: 9px 14px; border-radius: 14px; border: 1px solid #EFE3E6; box-shadow: 0 12px 28px -14px rgba(42,14,27,.45); animation: sbIn .4s ease both; cursor: pointer; }
  .sb-panel { position: fixed; right: 22px; bottom: 92px; z-index: 901; width: 380px; max-width: calc(100vw - 24px); height: 580px; max-height: calc(100vh - 120px);
    background: #FFF8F3; border: 1px solid #EFE3E6; border-radius: 24px; overflow: hidden; display: flex; flex-direction: column;
    box-shadow: 0 40px 80px -30px rgba(42,14,27,.55); animation: sbIn .25s cubic-bezier(.22,.61,.36,1) both; font-family: inherit; }
  @keyframes sbIn { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: none; } }
  .sb-head { padding: 16px 16px 14px; color: #fff; display: flex; align-items: center; gap: 12px;
    background: radial-gradient(120% 160% at 100% 0%, #7A1236 0%, #3A0E1F 60%, #2A0E1B 100%); }
  .sb-ava { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px;
    color: #5C0A22; background: linear-gradient(120deg, #F6DE84, #E0B84A); }
  .sb-head b { display: block; font-size: 15px; }
  .sb-head span { font-size: 12px; color: rgba(255,255,255,.7); display: flex; align-items: center; gap: 6px; }
  .sb-head span i { width: 7px; height: 7px; border-radius: 50%; background: #2DB36F; display: inline-block; }
  .sb-icon-btn { margin-left: auto; background: rgba(255,255,255,.1); border: 0; color: #fff; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .sb-icon-btn:hover { background: rgba(255,255,255,.2); }
  .sb-actions { display: flex; gap: 6px; padding: 10px 12px; border-bottom: 1px solid #EFE3E6; background: #fff; }
  .sb-action { flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 12px; font-weight: 700; padding: 8px 6px; border-radius: 999px;
    border: 1px solid #EFE3E6; background: #fff; color: #2A0E1B; cursor: pointer; white-space: nowrap; }
  .sb-action:hover { border-color: #C51950; color: #C51950; }
  .sb-body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px 12px; display: flex; flex-direction: column; gap: 10px; }
  .sb-msg { max-width: 88%; font-size: 14px; line-height: 1.5; padding: 10px 13px; border-radius: 16px; white-space: pre-line; animation: sbIn .25s ease both; }
  .sb-bot { align-self: flex-start; background: #fff; border: 1px solid #EFE3E6; color: #2A0E1B; border-bottom-left-radius: 6px; }
  .sb-user { align-self: flex-end; color: #fff; border-bottom-right-radius: 6px; background: linear-gradient(120deg, #C51950 0%, #96123B 100%); }
  .sb-link { display: inline-flex; align-items: center; gap: 4px; margin-top: 8px; font-size: 13px; font-weight: 700; color: #C51950; background: #FBEEF2; border: 0; padding: 6px 11px; border-radius: 999px; cursor: pointer; }
  .sb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .sb-chip { font-size: 12.5px; font-weight: 600; padding: 7px 11px; border-radius: 999px; border: 1px solid #F2D3DE; background: #fff; color: #96123B; cursor: pointer; text-align: left; }
  .sb-chip:hover { background: #FBEEF2; }
  .sb-chip.cat { background: #2A0E1B; color: #F0CA6C; border-color: #2A0E1B; }
  .sb-sugg { display: grid; gap: 6px; margin-top: 8px; }
  .sb-sugg button { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; font-size: 13px; font-weight: 600; color: #2A0E1B;
    background: #FFF8F3; border: 1px solid #EFE3E6; border-radius: 12px; padding: 8px 10px; cursor: pointer; }
  .sb-sugg button:hover { border-color: #C51950; }
  .sb-foot { padding: 10px; border-top: 1px solid #EFE3E6; background: #fff; display: flex; gap: 8px; }
  .sb-input { flex: 1; border: 1px solid #EFE3E6; border-radius: 999px; padding: 10px 14px; font-size: 14px; outline: none; background: #FFF8F3; color: #2A0E1B; font-family: inherit; }
  .sb-input:focus { border-color: #C51950; background: #fff; }
  .sb-send { width: 42px; height: 42px; border-radius: 50%; border: 0; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;
    background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%); }
  .sb-send:disabled { opacity: .5; cursor: default; }
  .sb-form { flex: 1; overflow-y: auto; padding: 16px; display: grid; gap: 12px; align-content: start; }
  .sb-form h3 { margin: 0; font-size: 17px; color: #2A0E1B; }
  .sb-form p { margin: 0; font-size: 13.5px; color: #7A5C67; line-height: 1.5; }
  .sb-form label { display: grid; gap: 5px; font-size: 12.5px; font-weight: 700; color: #4A2A37; }
  .sb-form input, .sb-form select, .sb-form textarea { border: 1px solid #EFE3E6; border-radius: 12px; padding: 10px 12px; font-size: 14px; font-family: inherit; background: #fff; color: #2A0E1B; outline: none; }
  .sb-form input:focus, .sb-form select:focus, .sb-form textarea:focus { border-color: #C51950; }
  .sb-form textarea { resize: vertical; min-height: 96px; }
  .sb-stars { display: flex; gap: 6px; }
  .sb-stars button { background: none; border: 0; padding: 2px; cursor: pointer; color: #E8D3B0; }
  .sb-stars button.on { color: #E0B84A; }
  .sb-submit { border: 0; border-radius: 999px; padding: 12px 18px; font-size: 14.5px; font-weight: 700; color: #fff; cursor: pointer;
    background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%); box-shadow: 0 10px 22px -12px rgba(150,18,59,.75); }
  .sb-submit:disabled { opacity: .55; cursor: default; }
  .sb-err { display: flex; gap: 6px; align-items: flex-start; font-size: 13px; color: #96123B; background: #FBEEF2; padding: 9px 11px; border-radius: 10px; }
  .sb-done { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 28px; gap: 10px; }
  .sb-done b { font-size: 18px; color: #2A0E1B; }
  .sb-done p { margin: 0; font-size: 14px; color: #7A5C67; line-height: 1.5; }
  .sb-ref { font-weight: 800; color: #96123B; background: #FBEEF2; padding: 6px 12px; border-radius: 999px; font-size: 14px; }
  @media (max-width: 480px) {
    .sb-panel { right: 12px; left: 12px; width: auto; bottom: 84px; height: calc(100vh - 110px); }
    .sb-fab { right: 14px; bottom: 14px; }
    .sb-hint { display: none; }
  }
  @media print { .sb-fab, .sb-panel, .sb-hint { display: none !important; } }
`;

const WELCOME: Msg = {
  from: "bot",
  text: "Bonjour 👋 Je suis l'assistant Host Pro. Posez-moi votre question, ou choisissez un thème ci-dessous. Je peux aussi enregistrer une réclamation ou votre avis.",
};

export function SupportBot({ loggedIn = false }: { loggedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [view, setView] = useState<View>("chat");
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME]);
  const [cat, setCat] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [ref, setRef] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (sessionStorage.getItem("hp_sb_seen")) return;
    const t = window.setTimeout(() => setHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, cat, view]);

  const toggle = () => {
    setOpen((o) => !o);
    setHint(false);
    sessionStorage.setItem("hp_sb_seen", "1");
  };

  const answer = (f: FaqItem) => {
    setMsgs((m) => [...m, { from: "user", text: f.q }, { from: "bot", text: f.a, link: f.link }]);
    setCat(null);
  };

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setInput("");
    setCat(null);
    const found = searchFaq(t);
    const low = t.toLowerCase();
    if (/r[ée]clam|plainte|probl[eè]me grave|rembours/.test(low) && !found.length) {
      setMsgs((m) => [...m, { from: "user", text: t }, { from: "bot", text: "Je comprends. Je vous ouvre le formulaire de réclamation : notre équipe traitera votre demande." }]);
      setView("complaint");
      return;
    }
    if (/\bavis\b|noter|note |[ée]toile/.test(low) && !found.length) {
      setMsgs((m) => [...m, { from: "user", text: t }]);
      setView("review");
      return;
    }
    if (!found.length) {
      setMsgs((m) => [...m, { from: "user", text: t }, {
        from: "bot",
        text: "Je n'ai pas de réponse toute prête à cette question. Choisissez un thème ci-dessous, reformulez avec d'autres mots, ou faites une réclamation : un membre de l'équipe vous répondra.",
      }]);
      return;
    }
    const [best, ...rest] = found;
    setMsgs((m) => [...m, { from: "user", text: t }, { from: "bot", text: best.a, link: best.link, suggestions: rest }]);
  };

  const go = (href: string) => {
    if (!loggedIn && !["/crowdfunding", "/privacy", "/forgot-password"].includes(href)) {
      router.push(`/login?redirect=${encodeURIComponent(href)}`);
    } else router.push(href);
    setOpen(false);
  };

  if (pathname?.startsWith("/pdf")) return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {hint && !open && <div className="sb-hint" onClick={toggle}>Une question ? Je vous aide 👋</div>}
      <button className="sb-fab" onClick={toggle} aria-label={open ? "Fermer l'assistant" : "Ouvrir l'assistant Host Pro"} aria-expanded={open}>
        {open ? <X size={24} /> : <MessageCircle size={25} />}
        {!open && <span className="sb-fab-dot" aria-hidden />}
      </button>

      {open && (
        <div className="sb-panel" role="dialog" aria-label="Assistant Host Pro">
          <div className="sb-head">
            {view !== "chat" && view !== "done" ? (
              <button className="sb-icon-btn" style={{ marginLeft: 0 }} onClick={() => setView("chat")} aria-label="Retour"><ArrowLeft size={17} /></button>
            ) : <span className="sb-ava">HP</span>}
            <div>
              <b>Assistant Host Pro</b>
              <span><i /> Réponses instantanées</span>
            </div>
            <button className="sb-icon-btn" onClick={toggle} aria-label="Fermer"><X size={17} /></button>
          </div>

          {view === "chat" && (
            <>
              <div className="sb-actions">
                <button className="sb-action" onClick={() => { setCat(null); setMsgs((m) => [...m, { from: "bot", text: "Voici les thèmes sur lesquels je peux vous aider :" }]); }}><HelpCircle size={14} /> Questions</button>
                <button className="sb-action" onClick={() => setView("complaint")}><AlertCircle size={14} /> Réclamation</button>
                <button className="sb-action" onClick={() => setView("review")}><Star size={14} /> Laisser un avis</button>
              </div>
              <div className="sb-body" ref={bodyRef}>
                {msgs.map((m, i) => (
                  <div key={i} className={`sb-msg ${m.from === "bot" ? "sb-bot" : "sb-user"}`}>
                    {m.text}
                    {m.from === "bot" && m.link && (
                      <div><button className="sb-link" onClick={() => go(m.link!.href)}>{m.link.label} <ChevronRight size={14} /></button></div>
                    )}
                    {m.from === "bot" && m.suggestions && m.suggestions.length > 0 && (
                      <div className="sb-sugg">
                        <span style={{ fontSize: 12, color: "#8A6B76" }}>Ces questions peuvent aussi vous aider :</span>
                        {m.suggestions.map((f) => <button key={f.id} onClick={() => answer(f)}>{f.q} <ChevronRight size={14} /></button>)}
                      </div>
                    )}
                  </div>
                ))}
                <div className="sb-chips">
                  {cat
                    ? <>
                        <button className="sb-chip cat" onClick={() => setCat(null)}>← Tous les thèmes</button>
                        {FAQ.filter((f) => f.cat === cat).map((f) => <button key={f.id} className="sb-chip" onClick={() => answer(f)}>{f.q}</button>)}
                      </>
                    : CATEGORIES.map((c) => <button key={c.id} className="sb-chip" onClick={() => setCat(c.id)}>{c.label}</button>)}
                </div>
              </div>
              <form className="sb-foot" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
                <input className="sb-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Écrivez votre question…" maxLength={300} aria-label="Votre question" />
                <button className="sb-send" type="submit" disabled={!input.trim()} aria-label="Envoyer"><Send size={17} /></button>
              </form>
            </>
          )}

          {view === "complaint" && <ComplaintForm loggedIn={loggedIn} page={pathname ?? ""} onDone={(r) => { setRef(r); setView("done"); }} />}
          {view === "review" && <ReviewForm loggedIn={loggedIn} page={pathname ?? ""} onDone={(r) => { setRef(r); setView("done"); }} />}

          {view === "done" && (
            <div className="sb-done">
              <CheckCircle2 size={44} color="#1B7A4A" />
              <b>Merci, c&apos;est bien enregistré.</b>
              {ref && <span className="sb-ref">Référence {ref}</span>}
              <p>Conservez cette référence. Notre équipe traite les demandes dans l&apos;ordre d&apos;arrivée et vous recontacte par e-mail si besoin.</p>
              <button className="sb-submit" onClick={() => { setView("chat"); setRef(""); }}>Revenir à l&apos;assistant</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function useSubmit(onDone: (ref: string) => void) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const submit = async (payload: Record<string, unknown>) => {
    setSending(true); setError("");
    try {
      const r = await api.post("/support/feedback", payload);
      onDone(r.data?.reference ?? "");
    } catch (e: any) {
      setError(e?.response?.data?.error ?? "L'envoi a échoué. Vérifiez votre connexion et réessayez, ou écrivez à contact@hostpro.fr.");
    } finally { setSending(false); }
  };
  return { sending, error, submit };
}

function ComplaintForm({ loggedIn, page, onDone }: { loggedIn: boolean; page: string; onDone: (r: string) => void }) {
  const [category, setCategory] = useState("bug");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const { sending, error, submit } = useSubmit(onDone);
  const valid = subject.trim().length >= 3 && message.trim().length >= 10 && (loggedIn || /\S+@\S+\.\S+/.test(email));
  return (
    <form className="sb-form" onSubmit={(e) => { e.preventDefault(); if (valid) submit({ kind: "complaint", category, subject, message, page, ...(email ? { email } : {}) }); }}>
      <h3>Faire une réclamation</h3>
      <p>Décrivez le problème le plus précisément possible : logement, plateforme, date. Nous vous répondrons rapidement.</p>
      <label>Type de problème
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="bug">Un bug ou une erreur</option>
          <option value="sync">Synchronisation des calendriers</option>
          <option value="billing">Facturation ou abonnement</option>
          <option value="account">Compte ou connexion</option>
          <option value="other">Autre</option>
        </select>
      </label>
      <label>Sujet
        <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} placeholder="Ex. : réservation Airbnb non importée" required />
      </label>
      <label>Description
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000} placeholder="Que s'est-il passé ? Qu'attendiez-vous ?" required />
      </label>
      {!loggedIn && (
        <label>Votre e-mail (pour vous répondre)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="vous@exemple.com" required />
        </label>
      )}
      {error && <div className="sb-err"><AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />{error}</div>}
      <button className="sb-submit" type="submit" disabled={!valid || sending}>{sending ? "Envoi…" : "Envoyer ma réclamation"}</button>
    </form>
  );
}

function ReviewForm({ loggedIn, page, onDone }: { loggedIn: boolean; page: string; onDone: (r: string) => void }) {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const { sending, error, submit } = useSubmit(onDone);
  const valid = rating > 0 && (loggedIn || /\S+@\S+\.\S+/.test(email));
  const labels = ["", "Très décevant", "Décevant", "Correct", "Très bien", "Excellent"];
  return (
    <form className="sb-form" onSubmit={(e) => { e.preventDefault(); if (valid) submit({ kind: "review", rating, message, page, ...(email ? { email } : {}) }); }}>
      <h3>Laisser un avis</h3>
      <p>Votre avis nous aide à améliorer Host Pro. Il reste privé et n&apos;est pas publié sans votre accord.</p>
      <div>
        <div className="sb-stars" role="radiogroup" aria-label="Note">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" className={n <= rating ? "on" : ""} onClick={() => setRating(n)} aria-label={`${n} étoile${n > 1 ? "s" : ""}`} aria-checked={n === rating} role="radio">
              <Star size={30} fill={n <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <span style={{ fontSize: 13, color: "#96123B", fontWeight: 700 }}>{labels[rating]}</span>
      </div>
      <label>Votre commentaire (facultatif)
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} placeholder="Ce que vous aimez, ce qui pourrait être mieux…" />
      </label>
      {!loggedIn && (
        <label>Votre e-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="vous@exemple.com" required />
        </label>
      )}
      {error && <div className="sb-err"><AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />{error}</div>}
      <button className="sb-submit" type="submit" disabled={!valid || sending}>{sending ? "Envoi…" : "Envoyer mon avis"}</button>
    </form>
  );
}
