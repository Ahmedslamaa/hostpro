import type { Metadata } from "next";
import LandingPage from "./_landing/LandingPage";
import { PLANS } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

const TITLE = "Host Pro — Logiciel de gestion locative saisonnière";
const DESCRIPTION =
  "Réservations Airbnb, Booking et Vrbo, ménages, messages et tarifs : gérez vos locations saisonnières sur la Côte d'Azur et à Monaco. Essai 14 jours sans carte.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: TITLE, description: DESCRIPTION },
  twitter: { title: TITLE, description: DESCRIPTION },
};

// Prix lus dans la configuration des offres (lib/plans.ts) — aucune valeur inventée.
const paid = [PLANS.starter, PLANS.pro].filter((p) => p.price > 0 && !p.priceLabel);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Host Pro",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      email: "contact@hostpro.fr",
      areaServed: ["Côte d'Azur", "Monaco"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Host Pro",
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      name: "Host Pro",
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Logiciel de gestion locative saisonnière (PMS)",
      operatingSystem: "Web, iOS, Android (navigateur)",
      inLanguage: "fr-FR",
      description: DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      ...(paid.length
        ? {
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "EUR",
              lowPrice: Math.min(...paid.map((p) => p.price)),
              highPrice: Math.max(...paid.map((p) => p.price)),
              offerCount: paid.length,
            },
          }
        : {}),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LandingPage />
    </>
  );
}
