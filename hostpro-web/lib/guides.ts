/**
 * Guides pratiques (SEO). Règle : chaque chiffre réglementaire est daté,
 * sourcé, et le lecteur est renvoyé vers la source officielle.
 */
export interface GuideBlock { h: string; p?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } }
export interface Guide {
  slug: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  updated: string;        // ISO
  updatedLabel: string;
  blocks: GuideBlock[];
  sources: { label: string; url: string }[];
  related: string[];      // chemins internes
}

export const GUIDES: Guide[] = [
  {
    slug: "taxe-de-sejour-nice",
    title: "Taxe de séjour à Nice : barème, calcul et déclaration pour les hôtes",
    description:
      "Taxe de séjour à Nice pour un meublé de tourisme : barème classé et non classé, taxe additionnelle, exemple de calcul et rôle d'Airbnb et Booking.",
    h1: "Taxe de séjour à Nice : ce que tout hôte doit savoir",
    lead:
      "Qui la paie, combien, et qui la reverse ? L'essentiel sur la taxe de séjour des meublés de tourisme à Nice, avec un exemple de calcul.",
    updated: "2026-12-23",
    updatedLabel: "23 décembre 2026",
    blocks: [
      {
        h: "Le principe",
        p: [
          "La taxe de séjour est payée par le voyageur, en plus du prix de la nuitée. L'hôte (ou la plateforme qui encaisse le paiement) la collecte puis la reverse à la collectivité. À Nice, elle est instituée par la Métropole Nice Côte d'Azur.",
          "Les mineurs en sont exonérés, ainsi que certaines autres catégories prévues par la loi (travailleurs saisonniers employés dans la commune, personnes en hébergement d'urgence…).",
        ],
      },
      {
        h: "Meublé non classé : un pourcentage du prix",
        p: [
          "Pour un logement non classé, la taxe est proportionnelle : un pourcentage du prix de la nuitée hors taxes, par personne, dans la limite d'un plafond. Le taux communiqué pour Nice est de 5 %, auquel s'ajoute une taxe additionnelle régionale de 34 %, soit environ 6,7 % au total.",
          "Le prix pris en compte est celui de la nuitée divisé par le nombre d'occupants (mineurs compris), puis la taxe s'applique aux seuls occupants assujettis.",
        ],
      },
      {
        h: "Meublé classé : un tarif fixe par nuit",
        p: ["Pour un meublé de tourisme classé, le montant est fixe par personne et par nuit. Barème communiqué pour Nice, taxe additionnelle de 34 % comprise :"],
        table: {
          head: ["Classement", "Par personne et par nuit"],
          rows: [["1 étoile", "1,07 €"], ["2 étoiles", "1,34 €"], ["3 étoiles", "2,28 €"], ["4 étoiles", "3,48 €"], ["5 étoiles", "4,69 €"]],
        },
      },
      {
        h: "Exemple de calcul (meublé non classé)",
        list: [
          "Nuitée : 100 € pour 2 adultes, soit 50 € par personne.",
          "Taxe communale : 5 % × 50 € = 2,50 € par personne.",
          "Taxe additionnelle de 34 % : 2,50 € × 1,34 ≈ 3,35 € par personne.",
          "Total : environ 6,70 € par nuit pour le séjour.",
        ],
      },
      {
        h: "Airbnb, Booking… et vos réservations directes",
        p: [
          "Les plateformes qui encaissent le paiement pour votre compte collectent généralement la taxe de séjour et la reversent elles-mêmes. Vérifiez dans chaque plateforme ce qui est réellement collecté pour votre annonce.",
          "Pour les réservations directes (votre site, un client fidèle, un virement), c'est à vous de collecter la taxe et de la déclarer auprès de la Métropole selon le calendrier prévu.",
        ],
      },
      {
        h: "Bien s'organiser",
        p: [
          "Gardez une trace de chaque séjour : dates, nombre de voyageurs (adultes et mineurs), prix et canal de réservation. Avec Host Pro, toutes vos réservations Airbnb, Booking.com, Vrbo et directes sont réunies au même endroit, ce qui facilite ce suivi.",
        ],
      },
    ],
    sources: [
      { label: "Métropole Nice Côte d'Azur — taxe de séjour (site officiel)", url: "https://www.nicecotedazur.org/" },
      { label: "Service-public.fr — taxe de séjour", url: "https://www.service-public.gouv.fr/professionnels-entreprises/vosdroits/F31635" },
    ],
    related: ["/logiciel-gestion-locative/nice", "/guides/numero-enregistrement-meuble-de-tourisme"],
  },
  {
    slug: "numero-enregistrement-meuble-de-tourisme",
    title: "Numéro d'enregistrement d'un meublé de tourisme : loi Le Meur et démarches",
    description:
      "Loi Le Meur : déclaration du meublé de tourisme, numéro d'enregistrement sur les annonces, fiscalité micro-BIC et pouvoirs des communes. Le point pour les hôtes.",
    h1: "Numéro d'enregistrement et loi Le Meur : le point pour les hôtes",
    lead:
      "Déclarer son meublé, afficher son numéro sur Airbnb ou Booking, comprendre la nouvelle fiscalité : ce que la loi du 19 novembre 2024 change pour vous.",
    updated: "2026-12-23",
    updatedLabel: "23 décembre 2026",
    blocks: [
      {
        h: "Ce que dit la loi",
        p: [
          "La loi n° 2024-1039 du 19 novembre 2024, dite « loi Le Meur », renforce l'encadrement des meublés de tourisme. Son nom complet : loi visant à renforcer les outils de régulation des meublés de tourisme à l'échelle locale. Elle généralise la déclaration préalable du logement, avec un numéro d'enregistrement qui doit figurer sur chaque annonce, y compris pour une résidence principale.",
          "Un téléservice national de déclaration est prévu. Sa date d'ouverture a évolué : en attendant, la déclaration se fait auprès de votre mairie (formulaire Cerfa ou téléservice communal, comme à Nice ou Cannes).",
        ],
      },
      {
        h: "Les démarches, étape par étape",
        list: [
          "Vérifiez si votre commune impose une autorisation de changement d'usage (fréquent dans les grandes villes pour les résidences secondaires).",
          "Déclarez votre meublé auprès de la mairie ou du téléservice en vigueur et obtenez votre numéro d'enregistrement.",
          "Ajoutez ce numéro sur toutes vos annonces (Airbnb, Booking.com, Vrbo, site direct).",
          "Vérifiez le règlement de votre copropriété : la loi facilite l'encadrement des locations de courte durée en copropriété.",
          "Collectez et reversez la taxe de séjour selon les règles de votre commune.",
        ],
      },
      {
        h: "Ce qui change côté fiscalité (micro-BIC)",
        p: ["La loi a réduit l'avantage fiscal des meublés de tourisme au régime micro-BIC. Selon Service-public.fr (revenus 2025) :"],
        table: {
          head: ["Type de meublé", "Abattement", "Plafond de recettes"],
          rows: [["Meublé de tourisme non classé", "30 %", "15 000 €"], ["Meublé de tourisme classé", "50 %", "77 700 € (revalorisé périodiquement)"]],
        },
      },
      {
        h: "De nouveaux pouvoirs pour les communes",
        p: [
          "Les communes disposent d'outils renforcés : réduction possible du nombre de jours de location autorisés pour une résidence principale, quotas d'autorisations, zones réservées à l'habitation, exigences de performance énergétique. Les règles varient donc d'une ville à l'autre : renseignez-vous auprès de votre mairie avant de mettre en location.",
        ],
      },
      {
        h: "Les sanctions",
        p: [
          "Louer sans déclaration ou afficher un numéro erroné expose à des amendes civiles, dont les montants ont été relevés par la loi. Les plateformes peuvent aussi retirer une annonce sans numéro valide.",
        ],
      },
      {
        h: "Rester organisé",
        p: [
          "Numéro d'enregistrement, classement, taxe de séjour, nombre de nuits louées : centralisez ces informations logement par logement. Host Pro réunit vos réservations de toutes les plateformes, ce qui vous aide à suivre l'activité de chaque bien.",
        ],
      },
    ],
    sources: [
      { label: "Légifrance — rechercher « loi n° 2024-1039 du 19 novembre 2024 »", url: "https://www.legifrance.gouv.fr/" },
      { label: "Service-public.fr — meublés de tourisme", url: "https://www.service-public.gouv.fr/particuliers/actualites/A18880" },
    ],
    related: ["/guides/taxe-de-sejour-nice", "/logiciel-conciergerie-airbnb"],
  },
];
