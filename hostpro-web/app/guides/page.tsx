import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { GuideLayout } from "@/components/seo/GuideLayout";

export const metadata: Metadata = {
  title: "Guides pour hôtes et conciergeries de la Côte d'Azur",
  description: "Taxe de séjour, numéro d'enregistrement, loi Le Meur : des guides pratiques et sourcés pour gérer vos locations saisonnières sur la Côte d'Azur.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  return (
    <GuideLayout>
      <span className="gd-eyebrow">Guides pratiques</span>
      <h1>Guides pour les hôtes de la Côte d&apos;Azur</h1>
      <p className="gd-lead">Réglementation, fiscalité, organisation : l&apos;essentiel pour louer sereinement, avec les sources officielles à vérifier.</p>
      <div className="gd-cards">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="gd-card">
            <b>{g.h1}</b>
            <p>{g.lead}</p>
          </Link>
        ))}
      </div>
    </GuideLayout>
  );
}
