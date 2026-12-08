import Link from "next/link";
import { SupportBot } from "@/components/support/SupportBot";
import {
  Bell, ArrowRight, MapPin, Building2, Users, Wallet, LineChart, KeyRound, Search, HandCoins,
  CalendarCheck, Repeat, ShieldCheck, AlertTriangle, FileText, Sun, Plane, Trophy, Eye, Sparkles, Check,
} from "lucide-react";

export const metadata = {
  title: "Investir ensemble sur la Côte d'Azur — Crowdfunding Host Pro",
  description:
    "Co-investissez dans des biens locatifs sélectionnés sur la Côte d'Azur, gérés par Host Pro. Revenus locatifs partagés au prorata, suivi en temps réel. Rejoignez la liste des premiers investisseurs.",
};

const NOTIFY =
  "mailto:contact@hostpro.fr?subject=" +
  encodeURIComponent("Crowdfunding Host Pro — rejoindre la liste des investisseurs") +
  "&body=" +
  encodeURIComponent("Bonjour,\n\nJe souhaite être informé(e) en priorité de l'ouverture des premiers projets d'investissement Host Pro.\n\nNom :\nVille :\nMontant envisagé (indicatif, sans engagement) :\n\nMerci !");

const CSS = `
  .cf { min-height: 100vh; background: #FFF8F3; color: #2A0E1B; }
  .cf-wrap { max-width: 1160px; margin: 0 auto; padding: 0 28px; }
  .cf-top { display: flex; align-items: center; justify-content: space-between; padding: 20px 0; }
  .cf-back { font-size: 14px; font-weight: 600; color: #2A0E1B; text-decoration: none; padding: 8px 16px; border-radius: 999px; border: 1px solid #EFE3E6; background: #fff; }
  .cf-back:hover { border-color: #C51950; color: #C51950; }

  /* Héro */
  .cf-hero { position: relative; overflow: hidden; border-radius: 32px; margin-top: 8px; display: grid; grid-template-columns: 1.15fr .85fr;
    background: radial-gradient(120% 140% at 85% 0%, #7A1236 0%, #3A0E1F 55%, #2A0E1B 100%); color: #fff; }
  .cf-hero-txt { position: relative; z-index: 1; padding: 64px 0 60px 56px; }
  .cf-hero-img { position: relative; min-height: 100%; }
  .cf-hero-img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 55% 50%; }
  .cf-hero-img::before { content: ""; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #3A0E1F 0%, rgba(58,14,31,.35) 35%, rgba(42,14,27,0) 70%); }
  .cf-hero-card { position: absolute; z-index: 2; right: 22px; bottom: 22px; background: rgba(255,255,255,.95); color: #2A0E1B; border-radius: 18px; padding: 14px 16px; width: 230px;
    box-shadow: 0 20px 40px -18px rgba(0,0,0,.5); font-size: 13px; }
  .cf-hero-card b { display: block; font-size: 14px; margin-bottom: 8px; }
  .cf-hero-card div { display: flex; align-items: center; gap: 8px; color: #5C3A47; margin-top: 5px; }
  .cf-hero-card svg { color: #C51950; flex-shrink: 0; }
  .cf-badge { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;
    color: #2A0E1B; background: linear-gradient(120deg, #F6DE84, #E0B84A); padding: 7px 14px; border-radius: 999px; }
  .cf-badge i { width: 8px; height: 8px; border-radius: 50%; background: #96123B; animation: cfPulse 1.8s ease-in-out infinite; }
  @keyframes cfPulse { 50% { opacity: .35; } }
  .cf-h1 { font-size: clamp(34px, 4.6vw, 58px); line-height: 1.04; letter-spacing: -0.035em; font-weight: 700; margin: 22px 0 18px; }
  .cf-h1 em, .cf-gold-txt { font-style: normal; background: linear-gradient(120deg, #F6DE84 0%, #E0B84A 50%, #D4A23C 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent; }
  .cf-lead { font-size: 18px; line-height: 1.6; color: rgba(255,255,255,.8); max-width: 560px; margin: 0; }
  .cf-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
  .cf-btn { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; padding: 14px 26px; border-radius: 999px; text-decoration: none; transition: transform .2s ease, background-position .6s ease; }
  .cf-btn:hover { transform: translateY(-1px); }
  .cf-gold { color: #fff; text-shadow: 0 1px 2px rgba(92,10,34,.35);
    background: linear-gradient(120deg, #E9C46A 0%, #D4A23C 40%, #B8862B 70%, #D9AE4E 100%); background-size: 200% 100%;
    box-shadow: 0 10px 26px -10px rgba(233,196,106,.8), inset 0 1px 0 rgba(255,255,255,.35); }
  .cf-gold:hover { background-position: 100% 0; }
  .cf-ghost { color: #fff; border: 1px solid rgba(255,255,255,.28); background: rgba(255,255,255,.06); }
  .cf-ghost:hover { background: rgba(255,255,255,.12); }
  .cf-hero-note { margin-top: 18px; font-size: 13px; color: rgba(255,255,255,.6); }

  /* Bande atouts */
  .cf-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 18px; }
  .cf-strip > div { background: #fff; border: 1px solid #EFE3E6; border-radius: 20px; padding: 18px; display: flex; gap: 12px; align-items: flex-start; }
  .cf-strip b { display: block; font-size: 15px; margin-bottom: 3px; }
  .cf-strip span { font-size: 13.5px; color: #7A5C67; line-height: 1.45; }
  .cf-ico { width: 42px; height: 42px; border-radius: 14px; background: #FBEEF2; color: #C51950; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  /* Sections */
  .cf-sec { padding: 88px 0 0; }
  .cf-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #fff;
    padding: 8px 16px; border-radius: 999px; background: linear-gradient(120deg, #C51950 0%, #96123B 60%, #5C0A22 100%);
    box-shadow: 0 8px 20px -10px rgba(150,18,59,.7), inset 0 1px 0 rgba(255,255,255,.18); }
  .cf-eyebrow::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #F0CA6C; box-shadow: 0 0 0 3px rgba(240,202,108,.25); }
  .cf-h2 { font-size: clamp(28px, 3.4vw, 42px); letter-spacing: -0.03em; line-height: 1.1; font-weight: 700; margin: 10px 0 14px; max-width: 720px; }
  .cf-sub { font-size: 17px; line-height: 1.6; color: #7A5C67; max-width: 680px; margin: 0 0 34px; }
  .cf-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .cf-card { background: #fff; border: 1px solid #EFE3E6; border-radius: 22px; padding: 26px; }
  .cf-card .cf-ico { margin-bottom: 16px; }
  .cf-card h3 { font-size: 18px; font-weight: 700; margin: 0 0 8px; letter-spacing: -0.01em; }
  .cf-card p { font-size: 15px; line-height: 1.6; color: #7A5C67; margin: 0; }

  /* Étapes */
  .cf-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
  .cf-step { position: relative; padding: 22px 20px; border-radius: 22px; background: #FBEEF2; }
  .cf-step .n { display: inline-flex; width: 32px; height: 32px; border-radius: 50%; align-items: center; justify-content: center; font-weight: 800; font-size: 14px;
    color: #fff; background: linear-gradient(120deg, #E9C46A, #B8862B); margin-bottom: 12px; }
  .cf-step h3 { font-size: 16px; font-weight: 700; margin: 0 0 6px; display: flex; align-items: center; gap: 6px; }
  .cf-step p { font-size: 14px; line-height: 1.55; color: #7A5C67; margin: 0; }

  /* Côte d'Azur */
  .cf-azur { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: stretch; }
  .cf-azur-dark { border-radius: 26px; padding: 34px; color: #fff; background: radial-gradient(120% 140% at 0% 0%, #7A1236 0%, #2A0E1B 80%); }
  .cf-azur-dark h3 { font-size: 24px; letter-spacing: -0.02em; margin: 0 0 10px; }
  .cf-azur-dark p { color: rgba(255,255,255,.75); line-height: 1.6; margin: 0; font-size: 15.5px; }
  .cf-azur-list { display: grid; gap: 12px; }
  .cf-azur-list > div { background: #fff; border: 1px solid #EFE3E6; border-radius: 20px; padding: 18px 20px; display: flex; gap: 14px; align-items: flex-start; }
  .cf-azur-list b { display: block; font-size: 15.5px; margin-bottom: 3px; }
  .cf-azur-list span { font-size: 14px; color: #7A5C67; line-height: 1.5; }

  /* Espace investisseur */
  .cf-dash { display: grid; grid-template-columns: .9fr 1.1fr; gap: 28px; align-items: center; }
  .cf-checks { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
  .cf-checks li { display: flex; gap: 10px; font-size: 15.5px; line-height: 1.5; color: #4A2A37; }
  .cf-checks svg { color: #1B7A4A; flex-shrink: 0; margin-top: 3px; }
  .cf-mock { background: #fff; border: 1px solid #EFE3E6; border-radius: 26px; padding: 22px; box-shadow: 0 30px 60px -40px rgba(92,10,34,.45); }
  .cf-mock-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .cf-mock-top b { font-size: 15px; }
  .cf-mock-tag { font-size: 11.5px; font-weight: 700; color: #96123B; background: #FBEEF2; padding: 4px 10px; border-radius: 999px; }
  .cf-mock-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
  .cf-mock-kpis div { background: #FFF8F3; border-radius: 14px; padding: 12px; font-size: 12px; color: #8A6B76; }
  .cf-mock-kpis i { display: block; height: 10px; border-radius: 6px; margin-top: 8px; background: linear-gradient(90deg, #F2D3DE, #FBEEF2); }
  .cf-mock-bars { display: flex; align-items: flex-end; gap: 8px; height: 120px; padding: 0 4px; border-bottom: 1px solid #F3E4D2; }
  .cf-mock-bars span { flex: 1; border-radius: 8px 8px 0 0; background: linear-gradient(180deg, #C51950, #96123B); opacity: .85; }
  .cf-mock-rows { margin-top: 14px; display: grid; gap: 8px; }
  .cf-mock-rows div { display: flex; justify-content: space-between; font-size: 13px; color: #5C3A47; padding: 9px 12px; background: #FFF8F3; border-radius: 12px; }
  .cf-mock-cap { margin-top: 12px; font-size: 12px; color: #8A6B76; text-align: center; }

  /* Risques */
  .cf-risk { border-radius: 26px; padding: 34px; background: #fff; border: 1px solid #EFE3E6; }
  .cf-risk-head { display: flex; gap: 14px; align-items: center; margin-bottom: 18px; }
  .cf-risk-head .cf-ico { background: rgba(240,202,108,.25); color: #7A5312; }
  .cf-risk-head h2 { font-size: clamp(24px, 2.6vw, 32px); letter-spacing: -0.02em; margin: 0; }
  .cf-risk-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 28px; }
  .cf-risk-grid div { font-size: 15px; line-height: 1.6; color: #5C3A47; }
  .cf-risk-grid b { color: #2A0E1B; }
  .cf-reg { margin-top: 20px; display: flex; gap: 12px; align-items: flex-start; padding: 16px 18px; border-radius: 16px; background: #FFF8F3; font-size: 14.5px; line-height: 1.6; color: #5C3A47; }
  .cf-reg svg { color: #C51950; flex-shrink: 0; margin-top: 2px; }

  /* FAQ */
  .cf-faq { display: grid; gap: 12px; max-width: 860px; }
  .cf-faq details { background: #fff; border: 1px solid #EFE3E6; border-radius: 18px; padding: 18px 22px; }
  .cf-faq summary { cursor: pointer; font-weight: 700; font-size: 16px; list-style: none; display: flex; justify-content: space-between; gap: 16px; }
  .cf-faq summary::-webkit-details-marker { display: none; }
  .cf-faq summary::after { content: "+"; color: #C51950; font-size: 20px; line-height: 1; }
  .cf-faq details[open] summary::after { content: "–"; }
  .cf-faq p { margin: 12px 0 0; font-size: 15px; line-height: 1.6; color: #7A5C67; }

  /* Final */
  .cf-final { margin: 88px 0 0; border-radius: 30px; padding: 56px 40px; text-align: center; color: #fff;
    background: radial-gradient(120% 140% at 50% 0%, #7A1236 0%, #3A0E1F 60%, #2A0E1B 100%); }
  .cf-final h2 { font-size: clamp(28px, 3.4vw, 40px); letter-spacing: -0.03em; margin: 14px 0 10px; }
  .cf-final p { color: rgba(255,255,255,.75); margin: 0 auto 28px; font-size: 16.5px; max-width: 560px; line-height: 1.6; }
  .cf-legal { padding: 34px 0 10px; font-size: 12.5px; line-height: 1.6; color: #8A6B76; max-width: 900px; margin: 0 auto; text-align: center; }
  .cf-foot { padding: 14px 0 44px; text-align: center; font-size: 14px; color: #8A6B76; }

  @media (max-width: 1000px) {
    .cf-steps { grid-template-columns: repeat(2, 1fr); }
    .cf-strip { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 860px) {
    .cf-hero { grid-template-columns: 1fr; border-radius: 24px; }
    .cf-hero-txt { padding: 44px 24px 36px; }
    .cf-hero-img { height: 260px; }
    .cf-hero-img::before { background: linear-gradient(180deg, #3A0E1F 0%, rgba(42,14,27,0) 45%); }
    .cf-grid, .cf-azur, .cf-dash, .cf-risk-grid { grid-template-columns: 1fr; }
    .cf-steps, .cf-strip { grid-template-columns: 1fr; }
    .cf-final { padding: 40px 22px; }
    .cf-risk { padding: 24px; }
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
          <div className="cf-hero-txt">
            <span className="cf-badge"><i /> Liste d&apos;attente ouverte · Premiers projets en préparation</span>
            <h1 className="cf-h1">Devenez copropriétaire de la <em>Côte d&apos;Azur</em>, à plusieurs.</h1>
            <p className="cf-lead">
              Host Pro réunit des investisseurs de la région pour acquérir ensemble des biens de location saisonnière
              soigneusement sélectionnés. Nous les gérons de A à Z, et les revenus locatifs nets sont partagés
              entre investisseurs, au prorata de leur participation.
            </p>
            <div className="cf-ctas">
              <a href={NOTIFY} className="cf-btn cf-gold"><Bell size={18} /> Rejoindre les premiers investisseurs</a>
              <a href="#modele" className="cf-btn cf-ghost">Comprendre le modèle <ArrowRight size={18} /></a>
            </div>
            <div className="cf-hero-note">Inscription gratuite et sans engagement · Investir comporte des risques, dont la perte en capital.</div>
          </div>
          <div className="cf-hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero-azur.webp" alt="Baie de Villefranche-sur-Mer sur la Côte d&apos;Azur, villas colorées et mer turquoise" />
            <div className="cf-hero-card">
              <b>Un bien, plusieurs investisseurs</b>
              <div><Search size={14} /> Sélectionné par Host Pro</div>
              <div><KeyRound size={14} /> Loué et géré par Host Pro</div>
              <div><HandCoins size={14} /> Revenus partagés au prorata</div>
            </div>
          </div>
        </section>

        {/* Atouts */}
        <div className="cf-strip">
          <div><span className="cf-ico"><Wallet size={20} /></span><div><b>Ticket accessible</b><span>Investir dans la pierre azuréenne sans acheter un bien entier seul.</span></div></div>
          <div><span className="cf-ico"><MapPin size={20} /></span><div><b>100 % Côte d&apos;Azur</b><span>Des biens choisis localement, par une équipe qui connaît le terrain.</span></div></div>
          <div><span className="cf-ico"><KeyRound size={20} /></span><div><b>Zéro gestion pour vous</b><span>Locations, ménage, voyageurs, entretien : Host Pro s&apos;occupe de tout.</span></div></div>
          <div><span className="cf-ico"><Eye size={20} /></span><div><b>Transparence totale</b><span>Réservations, revenus et dépenses visibles dans votre espace investisseur.</span></div></div>
        </div>

        {/* Pourquoi */}
        <section className="cf-sec">
          <div className="cf-eyebrow">L&apos;idée</div>
          <h2 className="cf-h2">L&apos;immobilier locatif azuréen, enfin ouvert à tous les investisseurs de la région.</h2>
          <p className="cf-sub">
            Acheter seul une villa à Cannes ou un appartement à Nice demande un apport élevé, du temps et un savoir-faire
            de gestion. En investissant à plusieurs, vous accédez à ce marché avec un ticket maîtrisé, et vous laissez
            la gestion à des professionnels équipés.
          </p>
          <div className="cf-grid">
            <div className="cf-card">
              <div className="cf-ico"><Building2 size={20} /></div>
              <h3>Un actif réel et tangible</h3>
              <p>Vous investissez dans des biens immobiliers concrets, que vous pouvez situer sur une carte et visiter, pas dans un produit abstrait.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><LineChart size={20} /></div>
              <h3>Des revenus issus de la location</h3>
              <p>Les biens sont loués en courte durée via Airbnb, Booking, Abritel et en direct. Les loyers nets alimentent les distributions aux investisseurs.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><Users size={20} /></div>
              <h3>Un projet local, entre voisins</h3>
              <p>Une communauté d&apos;investisseurs de la Côte d&apos;Azur qui fait grandir l&apos;économie touristique de sa propre région.</p>
            </div>
          </div>
        </section>

        {/* Modèle */}
        <section className="cf-sec" id="modele">
          <div className="cf-eyebrow">Le modèle</div>
          <h2 className="cf-h2">Du choix du bien au versement des revenus, en 5 étapes.</h2>
          <p className="cf-sub">Chaque projet suit le même parcours, documenté et communiqué aux investisseurs avant tout engagement.</p>
          <div className="cf-steps">
            <div className="cf-step"><span className="n">1</span><h3><Search size={15} /> Sélection</h3><p>Emplacement, demande touristique, état du bien, prix d&apos;achat : chaque bien est analysé avant d&apos;être proposé.</p></div>
            <div className="cf-step"><span className="n">2</span><h3><Users size={15} /> Collecte</h3><p>Le projet est présenté avec ses chiffres et ses risques. Les investisseurs choisissent librement leur participation.</p></div>
            <div className="cf-step"><span className="n">3</span><h3><KeyRound size={15} /> Acquisition</h3><p>Le bien est acquis, aménagé et mis en location sur les grandes plateformes et en réservation directe.</p></div>
            <div className="cf-step"><span className="n">4</span><h3><HandCoins size={15} /> Revenus</h3><p>Après charges et frais de gestion, les revenus locatifs nets sont distribués au prorata des parts détenues.</p></div>
            <div className="cf-step"><span className="n">5</span><h3><Repeat size={15} /> Sortie</h3><p>À l&apos;horizon prévu, le bien peut être revendu. Le produit de la vente revient aux investisseurs, plus-value ou moins-value comprise.</p></div>
          </div>
        </section>

        {/* Côte d'Azur */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Pourquoi la Côte d&apos;Azur</div>
          <h2 className="cf-h2">Une destination que le monde entier veut louer.</h2>
          <div className="cf-azur">
            <div className="cf-azur-dark">
              <Sparkles size={26} color="#F0CA6C" />
              <h3 style={{ marginTop: 14 }}>Un marché porté par le tourisme international</h3>
              <p>
                De Menton à Saint-Tropez, la Riviera attire chaque année des voyageurs du monde entier, en été comme hors saison.
                Pour un bien bien placé et bien géré, cette demande est la source des revenus locatifs.
              </p>
            </div>
            <div className="cf-azur-list">
              <div><span className="cf-ico"><Plane size={20} /></span><div><b>Accessibilité internationale</b><span>L&apos;aéroport Nice Côte d&apos;Azur et le TGV relient la région à l&apos;Europe et au monde.</span></div></div>
              <div><span className="cf-ico"><Trophy size={20} /></span><div><b>Grands événements toute l&apos;année</b><span>Festival de Cannes, Grand Prix de Monaco, Carnaval de Nice, salons et congrès.</span></div></div>
              <div><span className="cf-ico"><Sun size={20} /></span><div><b>Climat et art de vivre</b><span>Mer, soleil et douceur de vivre : une saison qui s&apos;étire bien au-delà de l&apos;été.</span></div></div>
            </div>
          </div>
        </section>

        {/* Host Pro / espace investisseur */}
        <section className="cf-sec">
          <div className="cf-dash">
            <div>
              <div className="cf-eyebrow">Notre différence</div>
              <h2 className="cf-h2">Une gestion pilotée par la technologie Host Pro.</h2>
              <p className="cf-sub" style={{ marginBottom: 22 }}>
                Les biens financés sont gérés avec la plateforme Host Pro, conçue pour les hôtes et conciergeries professionnels.
                Vous suivez votre investissement comme un professionnel.
              </p>
              <ul className="cf-checks">
                <li><Check size={18} /> Diffusion sur Airbnb, Booking, Abritel et réservation directe, calendriers synchronisés</li>
                <li><Check size={18} /> Prix ajustés selon la saison et la demande</li>
                <li><Check size={18} /> Ménage, arrivées et messages voyageurs organisés automatiquement</li>
                <li><Check size={18} /> Comptabilité par bien : chaque euro de revenu et de dépense est tracé</li>
                <li><Check size={18} /> Un espace investisseur pour suivre réservations, revenus et distributions</li>
              </ul>
            </div>
            <div className="cf-mock" aria-label="Maquette de l'espace investisseur">
              <div className="cf-mock-top"><b>Mon espace investisseur</b><span className="cf-mock-tag">Maquette</span></div>
              <div className="cf-mock-kpis">
                <div>Mes parts<i /></div>
                <div>Occupation<i /></div>
                <div>Distributions<i /></div>
              </div>
              <div className="cf-mock-bars">
                {[38, 52, 70, 92, 100, 84, 60, 46].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
              </div>
              <div className="cf-mock-rows">
                <div><span>Prochaine distribution</span><span>—</span></div>
                <div><span>Rapport mensuel du bien</span><span>Disponible</span></div>
              </div>
              <div className="cf-mock-cap">Maquette de l&apos;interface prévue. Aucune donnée réelle.</div>
            </div>
          </div>
        </section>

        {/* Engagements */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Nos engagements</div>
          <h2 className="cf-h2">Investir en confiance, les yeux ouverts.</h2>
          <div className="cf-grid">
            <div className="cf-card">
              <div className="cf-ico"><FileText size={20} /></div>
              <h3>Tout est écrit avant d&apos;investir</h3>
              <p>Prix d&apos;achat, travaux, frais, hypothèses de revenus et risques : chaque projet est présenté dans un document clair avant toute souscription.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><Wallet size={20} /></div>
              <h3>Des frais affichés</h3>
              <p>Frais de gestion et frais de plateforme communiqués à l&apos;avance. Pas de frais cachés.</p>
            </div>
            <div className="cf-card">
              <div className="cf-ico"><CalendarCheck size={20} /></div>
              <h3>Un reporting régulier</h3>
              <p>Réservations, revenus, dépenses et état du bien partagés régulièrement avec les investisseurs.</p>
            </div>
          </div>
        </section>

        {/* Risques & cadre */}
        <section className="cf-sec">
          <div className="cf-risk">
            <div className="cf-risk-head">
              <span className="cf-ico"><AlertTriangle size={20} /></span>
              <h2>Les risques à connaître</h2>
            </div>
            <div className="cf-risk-grid">
              <div><b>Perte en capital :</b> la valeur d&apos;un bien peut baisser. Vous pouvez perdre tout ou partie de la somme investie.</div>
              <div><b>Revenus non garantis :</b> les revenus locatifs dépendent de l&apos;occupation, des prix, des charges et de la réglementation locale.</div>
              <div><b>Liquidité limitée :</b> l&apos;investissement est immobilisé sur la durée du projet. Revendre ses parts avant terme peut être difficile.</div>
              <div><b>Risque réglementaire :</b> les règles sur la location meublée de tourisme peuvent évoluer et affecter l&apos;exploitation.</div>
            </div>
            <div className="cf-reg">
              <ShieldCheck size={20} />
              <div>
                <b>Cadre réglementaire.</b> Les projets seront proposés dans le cadre légal du financement participatif
                (règlement européen (UE) 2020/1503), par l&apos;intermédiaire d&apos;un prestataire agréé par l&apos;AMF. Un
                document d&apos;informations clés sera remis avant toute souscription. N&apos;investissez que l&apos;argent dont vous
                n&apos;avez pas besoin à court terme et diversifiez vos placements.
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="cf-sec">
          <div className="cf-eyebrow">Questions fréquentes</div>
          <h2 className="cf-h2">Ce que les investisseurs nous demandent.</h2>
          <div className="cf-faq">
            <details>
              <summary>Qui peut investir ?</summary>
              <p>Les projets s&apos;adressent en priorité aux particuliers et entrepreneurs de la Côte d&apos;Azur, sans être réservés à eux. Les conditions d&apos;éligibilité seront précisées pour chaque projet.</p>
            </details>
            <details>
              <summary>Quel est le montant minimum ?</summary>
              <p>Le ticket d&apos;entrée sera fixé au lancement des premiers projets, avec l&apos;objectif de rester accessible. Les personnes inscrites seront informées en premier.</p>
            </details>
            <details>
              <summary>Comment sont calculés et versés les revenus ?</summary>
              <p>Les revenus locatifs, une fois déduits les charges du bien et les frais de gestion, sont distribués au prorata des parts détenues. La fréquence des versements sera indiquée dans chaque projet.</p>
            </details>
            <details>
              <summary>Le rendement est-il garanti ?</summary>
              <p>Non. Aucun rendement n&apos;est garanti et le capital peut être perdu en partie ou en totalité. Les hypothèses présentées pour chaque projet sont des estimations, pas des promesses.</p>
            </details>
            <details>
              <summary>Combien de temps mon argent est-il investi ?</summary>
              <p>Chaque projet a une durée indicative, communiquée avant la souscription. À son terme, le bien peut être revendu et le produit de la vente redistribué aux investisseurs.</p>
            </details>
            <details>
              <summary>Quand les premiers projets ouvrent-ils ?</summary>
              <p>Les premiers projets sont en préparation. La date sera communiquée en priorité aux personnes inscrites sur la liste.</p>
            </details>
            <details>
              <summary>M&apos;inscrire m&apos;engage-t-il à investir ?</summary>
              <p>Non. L&apos;inscription sert uniquement à être informé en priorité. Vous restez libre de participer ou non, et pouvez vous désinscrire à tout moment.</p>
            </details>
          </div>
        </section>

        {/* Final */}
        <section className="cf-final">
          <span className="cf-badge"><i /> Places prioritaires</span>
          <h2>Soyez parmi les <span className="cf-gold-txt">premiers investisseurs</span>.</h2>
          <p>Laissez-nous vos coordonnées : vous recevrez en avant-première les premiers projets, leurs chiffres et leurs conditions, avant leur ouverture au public.</p>
          <a href={NOTIFY} className="cf-btn cf-gold"><Bell size={18} /> Rejoindre la liste des investisseurs</a>
        </section>

        <p className="cf-legal">
          Cette page présente un projet en préparation et ne constitue ni une offre au public de titres financiers, ni un
          conseil en investissement. Aucune souscription n&apos;est possible à ce stade. Investir dans l&apos;immobilier
          comporte des risques, notamment de perte totale ou partielle du capital et d&apos;illiquidité. Les revenus ne
          sont pas garantis.
        </p>
        <footer className="cf-foot">© {new Date().getFullYear()} Host Pro · <a href="mailto:contact@hostpro.fr" style={{ color: "inherit" }}>contact@hostpro.fr</a></footer>
        <SupportBot />
      </div>
    </div>
  );
}
