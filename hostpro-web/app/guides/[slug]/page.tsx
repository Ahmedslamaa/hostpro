import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/guides";
import { ALL_SEO_PAGES } from "@/lib/seo-pages";
import { SITE_URL } from "@/lib/site";
import { GuideLayout } from "@/components/seo/GuideLayout";

export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }
const find = (slug: string) => GUIDES.find((g) => g.slug === slug);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = find(params.slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", url: `/guides/${g.slug}`, title: g.title, description: g.description },
  };
}

function relatedLabel(path: string) {
  const guide = GUIDES.find((x) => `/guides/${x.slug}` === path);
  if (guide) return guide.h1;
  const page = ALL_SEO_PAGES.find((x) => `/${x.slug}` === path);
  return page ? (page.city ? `Logiciel de gestion locative à ${page.city}` : page.title) : path;
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = find(params.slug);
  if (!g) notFound();
  const url = `${SITE_URL}/guides/${g.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: g.h1,
        description: g.description,
        inLanguage: "fr-FR",
        datePublished: g.updated,
        dateModified: g.updated,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Host Pro", url: SITE_URL },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
          { "@type": "ListItem", position: 3, name: g.h1, item: url },
        ],
      },
    ],
  };
  return (
    <GuideLayout crumb={{ label: g.h1 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <span className="gd-eyebrow">Guide pratique</span>
        <h1>{g.h1}</h1>
        <p className="gd-lead">{g.lead}</p>
        <p className="gd-meta">Mis à jour le <time dateTime={g.updated}>{g.updatedLabel}</time> · Rédigé par l&apos;équipe Host Pro</p>
        <div className="gd-warn">Les règles et les tarifs évoluent régulièrement. Ce guide est informatif et ne remplace pas un conseil juridique ou fiscal : vérifiez toujours auprès des sources officielles citées en bas de page.</div>
        <div className="gd-body">
          {g.blocks.map((b) => (
            <section key={b.h}>
              <h2>{b.h}</h2>
              {b.p?.map((p, i) => <p key={i}>{p}</p>)}
              {b.list && <ul>{b.list.map((li) => <li key={li}>{li}</li>)}</ul>}
              {b.table && (
                <table>
                  <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
                </table>
              )}
            </section>
          ))}
        </div>
        <div className="gd-sources">
          <b>Sources officielles à consulter :</b>
          <ul>{g.sources.map((s) => <li key={s.url + s.label}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
        </div>
      </article>
      <section className="gd-cta">
        <h2>Toutes vos réservations au même endroit</h2>
        <p>Airbnb, Booking.com, Vrbo et réservations directes : testez Host Pro 14 jours, sans carte bancaire.</p>
        <Link href="/register" className="hp-btn hp-btn-primary">Démarrer mon essai gratuit <ArrowRight size={18} /></Link>
      </section>
      <nav className="gd-related" aria-label="À lire aussi">
        <b>À lire aussi : </b>
        {g.related.map((r) => <Link key={r} href={r}>{relatedLabel(r)}</Link>)}
      </nav>
    </GuideLayout>
  );
}
