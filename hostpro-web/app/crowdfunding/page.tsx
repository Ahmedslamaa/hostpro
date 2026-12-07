import Link from "next/link";
import { Bell, Sparkles, MapPin, MonitorSmartphone, Users, ArrowRight, Mail, CalendarClock, Gift } from "lucide-react";

export const metadata = {
  title: "Crowdfunding — Host Pro",
  description: "Le hub crowdfunding de Host Pro : soyez prévenu du lancement de notre campagne de financement participatif.",
};

const NOTIFY = "mailto:contact@hostpro.fr?subject=" + encodeURIComponent("Crowdfunding Host Pro — me prévenir du lancement");

const CSS = `
  .cf { min-height: 100vh; background: #FFF8F3; color: #2A0E1B; }
  .cf-wrap { max-width: 1120px; margin: 0 auto; padding: 0 28px; }
  .cf-top { display: flex; align-items: center; justify-content: space-between; padding: 20px 0; }
  .cf-back { font-size: 14px; font-weight: 600; color: #2A0E1B; text-decoration: none; padding: 8px 16px; border-radius: 999px; border: 1px solid #EFE3E6; background: #fff; }
  .cf-back:hover { border-color: #C51950; color: #C51950; }

  .cf-hero { position: relative; overflow: hidden; border-radius: 32px; margin-top: 8px; padding: 72px 56px;
    background: radial-gradient(120% 140% at 85% 0%, #7A1236 0%, #3A0E1F 55%, #2A0E1B 100%); color: #fff; }
  .cf-hero::after { content: ""; position: absolute; right: -120px; top: -120px; width: 420px; height: 420px; border-radius: 50%;
    background: radial-gradient(circle, rgba(240,202,108,.35) 0%, transparent 70%); pointer-events: none; }
  .cf-badge { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;
    color: #2A0E1B; background: linear-gradient(120deg, #F6DE84, #E0B84A); padding: 7px 14px; border-radius: 999px; }
  .cf-badge i { width: 8px; height: 8px; border-radius: 50%; background: #96123B; animation: cfPulse 1.8s ease-in-out infinite; }
  @keyframes cfPulse { 50% { opacity: .35; } }
  .cf-h1 { font-size: clamp(36px, 5vw, 60px); line-height: 1.05; letter-spacing: -0.035em; font-weight: 700; margin: 22px 0 18px; max-width: 760px; }
  .cf-h1 em { font-style: normal; background: linear-gradient(120deg, #F6DE84 0%, #E0B84A 50%, #D4A23C 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent; }
  .cf-lead { font-size: 18px; line-height: 1.6; color: rgba(255,255,255,.78); max-width: 620px; margin: 0; }
  .cf-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 34px; position: relative; z-index: 1; }
  .cf-btn { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; padding: 14px 26px; border-radius: 999px; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease, background-position .6s ease; }
  .cf-btn:hover { transform: translateY(-1px); }
  .cf-gold { color: #fff; text-shadow: 0 1px 2px rgba(92,10,34,.35);
    background: linear-gradient(120deg, #E9C46A 0%, #D4A23C 40%, #B8862B 70%, #D9AE4E 100%); background-size: 200% 100%;
    box-shadow: 0 10px 26px -10px rgba(233,196,106,.8), inset 0 1px 0 rgba(255,255,255,.35); }
  .cf-gold:hover { background-position: 100% 0; }
  .cf-ghost { color: #fff; border: 1px solid rgba(255,255,255,.28); background: rgba(255,255,255,.06); }
  .cf-ghost:hover { background: rgba(255,255,255,.12); }

  .cf-sec { padding: 80px 0 0; }
  .cf-eyebrow { font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #C51950; }
  .cf-h2 { font-size: clamp(28px, 3.4vw, 40px); letter-spacing: -0.03em; line-height: 1.1; font-weight: 700; margin: 10px 0 34px; max-width: 640px; }
  .cf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .cf-card { background: #fff; border: 1px solid #EFE3E6; border-radius: 22px; padding: 26px; }
  .cf-ico { width: 44px; height: 44px; border-radius: 14px; background: #FBEEF2; color: #C51950; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
  .cf-card h3 { font-size: 18px; font-weight: 700; margin: 0 0 8px; letter-spacing: -0.01em; }
  .cf-card p { font-size: 15px; line-height: 1.6; color: #7A5C67; margin: 0; }

  .cf-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; counter-reset: s; }
  .cf-step { position: relative; padding: 26px; border-radius: 22px; background: #FBEEF2; }
  .cf-step .n { display: inline-flex; width: 34px; height: 34px; border-radius: 50%; align-items: center; justify-content: center; font-weight: 800; font-size: 15px;
    color: #fff; background: linear-gradient(120deg, #E9C46A, #B8862B); margin-bottom: 14px; }
  .cf-step h3 { font-size: 17px; font-weight: 700; margin: 0 0 6px; }
  .cf-step p { font-size: 15px; line-height: 1.6; color: #7A5C67; margin: 0; }

  .cf-faq { display: grid; gap: 12px; max-width: 820px; }
  .cf-faq details { background: #fff; border: 1px solid #EFE3E6; border-radius: 18px; padding: 18px 22px; }
  .cf-faq summary { cursor: pointer; font-weight: 700; font-size: 16px; list-style: none; display: flex; justify-content: space-between; gap: 16px; }
  .cf-faq summary::after { content: "+"; color: #C51950; font-size: 20px; line-height: 1; }
  .cf-faq details[open] summary::after { content: "–"; }
  .cf-faq p { margin: 12px 0 0; font-size: 15px; line-height: 1.6; color: #7A5C67; }

  .cf-final { margin: 80px 0 0; border-radius: 28px; padding: 48px; text-align: center; background: #fff; border: 1px solid #EFE3E6; }
  .cf-final h2 { font-size: clamp(26px, 3vw, 34px); letter-spacing: -0.03em; margin: 0 0 10px; }
  .cf-final p { color: #7A5C67; margin: 0 0 26px; font-size: 16px; }
  .cf-foot { padding: 40px 0 48px; text-align: center; font-size: 14px; color: #8A6B76; }

  @media (max-width: 860px) {
    .cf-hero { padding: 48px 26px; border-radius: 24px; }
    .cf-grid, .cf-steps { grid-template-columns: 1fr; }
    .cf-final { padding: 34px 22px; }
  }
`;

export default function CrowdfundingPage() {
  return (
    <div className="cf">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="cf-wrap">
        <header className="cf-top">
          <Link href="/" style={{ textDecoration: "none" }}>
            <span className="hp-wordmark" style={{ fontSize: 22 }}>Host <span className="hp-wordmark-pro">Pro</span></span>
          </Link>
          <Link href="/" className="cf-back">← Retour au site</Link>
        </header>

        {/* Héro */}
        <section className="cf-hero">
          <span className="cf-badge"><i /> Campagne bientôt en ligne</span>
          <h1 className="cf-h1">Faites grandir Host Pro <em>avec nous</em>.</h1>
          <p className="cf-lead">
            Nous préparons une campagne de financement participatif pour accélérer le développement de Host Pro,
            la plateforme de gestion locative pensée pour les hôtes et conciergeries de la Côte d&apos;Azur.
          </p>
          <div className="cf-ctas">
            <a href={NOTIFY} className="cf-btn cf-gold"><Bell size={18} /> Être prévenu du lancement</a>
            <Link href="/" className="cf-btn cf-ghost">Découvrir la plateforme <ArrowRight size={18} /></Link>
          </div>
        </section>

        {/* Pourquoi */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Pourquoi nous soutenir</div>
          <h2 className="cf-h2">Un projet local, une plateforme déjà en ligne.</h2>
          <div className="cf-grid">
            <div className="cf-card">
              <div className="cf-ico"><MapPin size={20} /></div>
              <h3>Né sur la Côte d&apos;Azur</h3>
              <p>Host Pro est conçu pour les réalités des hôtes et des conciergeries de la région : saisonnalité, ménage, arrivées en série.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><MonitorSmartphone size={20} /></div>
              <h3>Déjà utilisable</h3>
              <p>Calendrier, messages, ménage, prix et comptes : la plateforme est en ligne et se découvre en démo, sans inscription.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><Users size={20} /></div>
              <h3>Construit avec vous</h3>
              <p>Soutenir la campagne, c&apos;est aussi peser sur les prochaines fonctionnalités et suivre le projet de près.</p>
            </div>
          </div>
        </section>

        {/* Étapes */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Comment ça va se passer</div>
          <h2 className="cf-h2">Trois étapes, et vous êtes aux premières loges.</h2>
          <div className="cf-steps">
            <div className="cf-step">
              <span className="n">1</span>
              <h3><Mail size={16} style={{ verticalAlign: -2, marginRight: 6 }} />Vous vous inscrivez</h3>
              <p>Un simple email pour rejoindre la liste d&apos;information. Aucun engagement.</p>
            </div>
            <div className="cf-step">
              <span className="n">2</span>
              <h3><CalendarClock size={16} style={{ verticalAlign: -2, marginRight: 6 }} />On vous annonce la date</h3>
              <p>Vous recevez la date et la plateforme de la campagne avant tout le monde.</p>
            </div>
            <div className="cf-step">
              <span className="n">3</span>
              <h3><Gift size={16} style={{ verticalAlign: -2, marginRight: 6 }} />Vous choisissez votre soutien</h3>
              <p>Les paliers et contreparties seront dévoilés au lancement de la campagne.</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Questions fréquentes</div>
          <h2 className="cf-h2">Ce qu&apos;il faut savoir.</h2>
          <div className="cf-faq">
            <details>
              <summary>Quand la campagne commence-t-elle ?</summary>
              <p>La date n&apos;est pas encore fixée. Elle sera communiquée en priorité aux personnes inscrites.</p>
            </details>
            <details>
              <summary>Sur quelle plateforme de financement ?</summary>
              <p>Elle sera précisée au lancement, avec toutes les conditions de participation.</p>
            </details>
            <details>
              <summary>M&apos;inscrire m&apos;engage-t-il à quelque chose ?</summary>
              <p>Non. L&apos;inscription sert uniquement à être prévenu. Vous pouvez demander à ne plus recevoir d&apos;email à tout moment.</p>
            </details>
          </div>
        </section>

        {/* Final */}
        <section className="cf-final">
          <Sparkles size={26} color="#D4A23C" />
          <h2>Envie d&apos;en faire partie ?</h2>
          <p>Laissez-nous votre email, on vous écrit dès que la campagne ouvre.</p>
          <a href={NOTIFY} className="cf-btn cf-gold"><Bell size={18} /> Être prévenu du lancement</a>
        </section>

        <footer className="cf-foot">© {new Date().getFullYear()} Host Pro · <a href="mailto:contact@hostpro.fr" style={{ color: "inherit" }}>contact@hostpro.fr</a></footer>
      </div>
    </div>
  );
}
