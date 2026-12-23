/** URL publique canonique du site (SEO : canonical, sitemap, Open Graph). */
export const SITE_URL = "https://hostpro.fr";

/** Pages publiques autorisées à l'indexation Google. Tout le reste reçoit noindex. */
export const SEO_LANDING_PATHS = [
  "/logiciel-gestion-locative/nice",
  "/logiciel-gestion-locative/cannes",
  "/logiciel-gestion-locative/antibes",
  "/logiciel-gestion-locative/monaco",
  "/logiciel-conciergerie-airbnb",
  "/guides",
  "/guides/taxe-de-sejour-nice",
  "/guides/numero-enregistrement-meuble-de-tourisme",
];
export const INDEXABLE_PATHS = ["/", "/cgu", "/privacy", ...SEO_LANDING_PATHS];
