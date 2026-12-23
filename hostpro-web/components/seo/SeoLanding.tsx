import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { CITY_PAGES, CONCIERGERIE_PAGE, type SeoPage } from "@/lib/seo-pages";

const CSS = `
  .sl { min-height: 100vh; background: #FFF8F3; color: #2A0E1B; }
  .sl-wrap { max-width: 1080px; margin: 0 auto; padding: 0 28px; }
  .sl-top { display: flex; align-items: center; justify-content: space-between; padding: 20px 0; }
  .sl-back { font-size: 14px; font-weight: 600; color: #2A0E1B; text-decoration: none; padding: 8px 16px; border-radius: 999px; border: 1px solid #EFE3E6; background: #fff; }
  .sl-back:hover { border-color: #C51950; color: #C51950; }
  .sl-crumbs { font-size: 13px; color: #8A6B77; margin: 8px 0 0; }
  .sl-crumbs a { color: #8A6B77; text-decoration: none; }
  .sl-crumbs a:hover { color: #C51950; }
  .sl-hero { margin-top: 14px; border-radius: 32px; padding: 64px 56px 56px; color: #fff;
    background: radial-gradient(120% 140% at 85% 0%, #7A1236 0%, #3A0E1F 55%, #2A0E1B 100%); }
  .sl-eyebrow { display: inline-flex; font-size: 12.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase;
    color: #2A0E1B; background: linear-gradient(120deg, #F6DE84, #E0B84A); padding: 7px 14px; border-radius: 999px; }
  .sl-h1 { font-size: clamp(32px, 4.4vw, 50px); line-height: 1.08; letter-spacing: -0.03em; font-weight: 700; margin: 20px 0 16px; max-width: 760px; }
  .sl-lead { font-size: 18px; line-height: 1.6; color: rgba(255,255,255,.82); max-width: 640px; margin: 0; }
  .sl-ctas { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 30px; }
  .sl-ghost { color: #fff; border: 1px solid rgba(255,255,255,.4); background: rgba(255,255,255,.08); }
  .sl-ghost:hover { background: rgba(255,255,255,.16); }
  .sl-note { font-size: 13.5px; color: rgba(255,255,255,.65); margin-top: 14px; }
  .sl-hl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 28px 0 0; }
  .sl-hl div { background: #fff; border: 1px solid #F1E4E8; border-radius: 20px; padding: 20px 22px; }
  .sl-hl b { display: flex; align-items: center; gap: 8px; font-size: 16px; }
  .sl-hl b svg { color: #C51950; }
  .sl-hl p { margin: 8px 0 0; color: #6B4A57; font-size: 14.5px; line-height: 1.55; }
  .sl-body { max-width: 760px; margin: 56px auto 0; }
  .sl-body h2 { font-size: 27px; letter-spacing: -0.02em; line-height: 1.2; margin: 44px 0 14px; }
  .sl-body p { font-size: 16.5px; line-height: 1.75; color: #4A2E39; margin: 0 0 14px; }
  .sl-faq { max-width: 760px; margin: 56px auto 0; }
  .sl-faq h2 { font-size: 27px; letter-spacing: -0.02em; margin: 0 0 16px; }
  .sl-faq details { background: #fff; border: 1px solid #F1E4E8; border-radius: 16px; padding: 16px 20px; margin-bottom: 10px; }
  .sl-faq summary { font-weight: 600; cursor: pointer; font-size: 16px; }
  .sl-faq details p { margin: 10px 0 0; color: #4A2E39; line-height: 1.65; }
  .sl-cta { margin: 64px 0 0; border-radius: 28px; padding: 44px; text-align: center; background: #fff; border: 1px solid #F1E4E8; }
  .sl-cta h2 { font-size: 28px; letter-spacing: -0.02em; margin: 0 0 10px; }
  .sl-cta p { color: #6B4A57; margin: 0 0 22px; }
  .sl-links { margin: 48px 0 0; padding: 28px 0 40px; border-top: 1px solid #F1E4E8; font-size: 14.5px; color: #6B4A57; }
  .sl-links b { color: #2A0E1B; margin-right: 6px; }
  .sl-links a { color: #96123B; text-decoration: none; margin-right: 14px; font-weight: 600; }
  .sl-links a:hover { text-decoration: underline; }
  @media (max-width: 760px) {
    .sl-hero { padding: 40px 24px 36px; border-radius: 24px; }
    .sl-hl { grid-template-columns: 1fr; }
    .sl-cta { padding: 32px 22px; }
  }
`;

export function SeoLanding({ page }: { page: SeoPage }) {
  const url = `${SITE_URL}/${page.slug}`;
  const crumbs = [
    { name: "Accueil", item: SITE_URL },
    { name: page.city ? `Gestion locative ${page.city}` : "Logiciel conciergerie Airbnb", item: url },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        url,
        name: page.title,
        description: page.description,
        inLanguage: "fr-FR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        ...(page.city ? { about: { "@type": "Place", name: page.city } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <div className="sl">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="sl-wrap">
        <header className="sl-top">
          <Link href="/" style={{ textDecoration: "none" }}>
            <span className="hp-wordmark" style={{ fontSize: 22 }}>Host <span className="hp-wordmark-pro">Pro</span></span>
          </Link>
          <Link href="/" className="sl-back">← Retour au site</Link>
        </header>

        <nav className="sl-crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link> › <span>{page.city ? `Gestion locative ${page.city}` : "Logiciel conciergerie Airbnb"}</span>
        </nav>

        <section className="sl-hero">
          <span className="sl-eyebrow">{page.eyebrow}</span>
          <h1 className="sl-h1">{page.h1}</h1>
          <p className="sl-lead">{page.lead}</p>
          <div className="sl-ctas">
            <Link href="/register" className="hp-btn hp-btn-primary">Démarrer mon essai gratuit <ArrowRight size={18} /></Link>
            <Link href="/#fonctionnalites" className="hp-btn sl-ghost">Voir les fonctionnalités</Link>
          </div>
          <div className="sl-note">14 jours d&apos;essai · Sans carte bancaire · Sans commission sur vos réservations</div>
        </section>

        <div className="sl-hl">
          {page.highlights.map((h) => (
            <div key={h.t}><b><Check size={18} />{h.t}</b><p>{h.d}</p></div>
          ))}
        </div>

        <article className="sl-body">
          {page.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          ))}
        </article>

        <section className="sl-faq">
          <h2>Questions fréquentes</h2>
          {page.faq.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </section>

        <section className="sl-cta">
          <h2>{page.city ? `Prêt à simplifier vos locations à ${page.city} ?` : "Prêt à faire grandir votre conciergerie ?"}</h2>
          <p>Testez Host Pro gratuitement pendant 14 jours, sans carte bancaire.</p>
          <Link href="/register" className="hp-btn hp-btn-primary">Créer mon compte <ArrowRight size={18} /></Link>
        </section>

        <footer className="sl-links">
          <b>Host Pro sur la Riviera :</b>
          {CITY_PAGES.filter((c) => c.slug !== page.slug).map((c) => (
            <Link key={c.slug} href={`/${c.slug}`}>Gestion locative {c.city}</Link>
          ))}
          {page.slug !== CONCIERGERIE_PAGE.slug && <Link href={`/${CONCIERGERIE_PAGE.slug}`}>Logiciel conciergerie Airbnb</Link>}
          <Link href="/guides">Guides pratiques</Link>
        </footer>
      </div>
    </div>
  );
}
