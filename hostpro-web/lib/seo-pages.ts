/**
 * Contenu des pages SEO locales. Règle : aucune statistique ni promesse
 * invérifiable — uniquement des repères locaux connus et les fonctions
 * réellement présentes dans Host Pro.
 */
export interface SeoSection { h: string; p: string[] }
export interface SeoFaq { q: string; a: string }
export interface SeoPage {
  slug: string;            // chemin complet, sans slash initial
  city?: string;
  title: string;           // balise <title> (sans suffixe)
  description: string;     // meta description (~155 car.)
  eyebrow: string;
  h1: string;
  lead: string;
  highlights: { t: string; d: string }[];
  sections: SeoSection[];
  faq: SeoFaq[];
}

const COMMON_FAQ: SeoFaq[] = [
  {
    q: "Host Pro prend-il une commission sur mes réservations ?",
    a: "Non. Host Pro est un abonnement mensuel, sans commission sur vos réservations. Vous pouvez tester gratuitement pendant 14 jours, sans carte bancaire.",
  },
  {
    q: "Avec quelles plateformes Host Pro se connecte-t-il ?",
    a: "Host Pro synchronise les calendriers d'Airbnb, Booking.com et Vrbo afin de centraliser vos réservations et de limiter les doubles réservations.",
  },
];

export const CITY_PAGES: SeoPage[] = [
  {
    slug: "logiciel-gestion-locative/nice",
    city: "Nice",
    title: "Logiciel de gestion locative saisonnière à Nice",
    description:
      "Gérez vos locations saisonnières à Nice : calendriers Airbnb, Booking et Vrbo synchronisés, ménages, messages voyageurs et statistiques. Essai 14 jours.",
    eyebrow: "Nice · Alpes-Maritimes",
    h1: "Le logiciel de gestion locative pensé pour les hôtes de Nice",
    lead:
      "Du Vieux-Nice à la Promenade des Anglais, Host Pro centralise réservations, ménages et messages de vos appartements meublés, depuis un seul écran.",
    highlights: [
      { t: "Calendriers unifiés", d: "Airbnb, Booking.com et Vrbo réunis dans un même planning." },
      { t: "Rotations rapides", d: "Chaque départ crée sa mission de ménage avec sa checklist." },
      { t: "Voyageurs internationaux", d: "Tous vos messages au même endroit, sans changer d'application." },
    ],
    sections: [
      {
        h: "Une demande portée par l'aéroport, la mer et les événements",
        p: [
          "Nice accueille des voyageurs toute l'année : week-ends depuis l'aéroport Nice Côte d'Azur, séjours d'été au bord de la Méditerranée, congrès, et pics de demande autour du Carnaval en février. Résultat : des séjours souvent courts, des arrivées tardives et des rotations serrées.",
          "Host Pro vous aide à garder le rythme : un calendrier commun pour toutes vos plateformes, des missions de ménage créées automatiquement à chaque départ et une vue claire des prochaines arrivées.",
        ],
      },
      {
        h: "Pour les propriétaires comme pour les conciergeries niçoises",
        p: [
          "Vous gérez un studio dans le Carré d'Or ou une vingtaine d'appartements entre le port et Cimiez ? Invitez vos collaborateurs et prestataires, donnez à chacun le bon accès et suivez qui fait quoi.",
          "Les statistiques par logement (taux d'occupation, revenus, prix moyen) vous aident à repérer les biens à optimiser, et la comptabilité génère relevés propriétaires et factures chaque mois.",
        ],
      },
      {
        h: "Restez en règle avec votre commune",
        p: [
          "La location meublée de tourisme est encadrée : déclaration en mairie, numéro d'enregistrement à afficher sur les annonces, taxe de séjour. Les règles évoluent : vérifiez toujours les obligations en vigueur auprès de la Ville de Nice et de la Métropole Nice Côte d'Azur.",
        ],
      },
    ],
    faq: [
      {
        q: "Host Pro est-il adapté à un seul appartement à Nice ?",
        a: "Oui. Le plan Starter convient aux propriétaires indépendants, et vous pouvez évoluer vers le plan Pro si votre parc grandit.",
      },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "logiciel-gestion-locative/cannes",
    city: "Cannes",
    title: "Logiciel de gestion locative saisonnière à Cannes",
    description:
      "Locations saisonnières à Cannes : centralisez réservations Airbnb, Booking et Vrbo, ménages et messages pendant le Festival et les congrès. Essai 14 jours.",
    eyebrow: "Cannes · Alpes-Maritimes",
    h1: "Gérez vos locations à Cannes, même au cœur des grands événements",
    lead:
      "Festival, salons professionnels, été sur la Croisette : Host Pro garde vos calendriers, vos équipes et vos voyageurs alignés quand la demande s'emballe.",
    highlights: [
      { t: "Pics de demande", d: "Un planning unique pour éviter les doubles réservations." },
      { t: "Équipes coordonnées", d: "Ménages et check-in assignés au bon prestataire." },
      { t: "Clientèle d'affaires", d: "Messages voyageurs centralisés, réponses plus rapides." },
    ],
    sections: [
      {
        h: "Une saison rythmée par le Palais des Festivals",
        p: [
          "À Cannes, le calendrier ne ressemble à aucun autre : Festival de Cannes en mai, salons professionnels comme le MIPIM ou le MIPCOM, congrès toute l'année et forte saison estivale. Les séjours se concentrent sur quelques jours, avec des voyageurs exigeants et souvent internationaux.",
          "Avec Host Pro, toutes vos réservations Airbnb, Booking.com et Vrbo arrivent dans un même calendrier, et chaque départ déclenche la mission de ménage correspondante.",
        ],
      },
      {
        h: "De la Croisette au Suquet, une vue claire de votre parc",
        p: [
          "Que vous louiez un appartement près de la rue d'Antibes ou un ensemble de biens entre la Californie et le Suquet, Host Pro vous montre en un coup d'œil les arrivées du jour, les logements prêts et ceux à préparer.",
          "Les statistiques par logement et la comptabilité intégrée (relevés propriétaires, commissions, factures) simplifient le suivi pour les conciergeries qui gèrent pour le compte de propriétaires.",
        ],
      },
      {
        h: "Anticiper la réglementation locale",
        p: [
          "Déclaration du meublé de tourisme, numéro d'enregistrement, taxe de séjour : renseignez-vous auprès de la mairie de Cannes et de l'agglomération Cannes Lérins sur les règles en vigueur avant chaque saison.",
        ],
      },
    ],
    faq: [
      {
        q: "Host Pro convient-il aux conciergeries cannoises ?",
        a: "Oui. Vous pouvez inviter votre équipe, attribuer les ménages et suivre plusieurs logements et propriétaires depuis un seul compte.",
      },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "logiciel-gestion-locative/antibes",
    city: "Antibes",
    title: "Logiciel de gestion locative saisonnière à Antibes",
    description:
      "Antibes et Juan-les-Pins : synchronisez Airbnb, Booking et Vrbo, organisez les ménages et répondez à vos voyageurs depuis un seul écran. Essai 14 jours.",
    eyebrow: "Antibes · Juan-les-Pins",
    h1: "Votre location saisonnière à Antibes, gérée sans stress",
    lead:
      "Vieil Antibes, Juan-les-Pins, Cap d'Antibes : Host Pro réunit réservations, ménages et messages pour que l'été reste une bonne saison.",
    highlights: [
      { t: "Saison d'été dense", d: "Tous vos calendriers synchronisés dans un même planning." },
      { t: "Ménages organisés", d: "Une mission par départ, avec checklist et prestataire." },
      { t: "Suivi des revenus", d: "Occupation, revenus et prix moyen par logement." },
    ],
    sections: [
      {
        h: "Une demande très saisonnière",
        p: [
          "Entre le port Vauban, les plages de Juan-les-Pins et le festival Jazz à Juan en juillet, l'activité se concentre fortement sur l'été. Il faut alors enchaîner les arrivées sans erreur, puis optimiser les mois plus calmes.",
          "Host Pro centralise vos réservations Airbnb, Booking.com et Vrbo et vous donne des statistiques par logement pour comparer vos saisons et ajuster vos prix.",
        ],
      },
      {
        h: "Villas et appartements, une même méthode",
        p: [
          "Une villa au Cap d'Antibes et un studio dans le Vieil Antibes n'ont pas les mêmes besoins, mais la même exigence : un logement prêt à l'heure. Host Pro crée la mission de ménage à chaque départ et la confie au bon prestataire.",
          "Vos messages voyageurs sont réunis au même endroit, pour répondre vite, même en pleine saison.",
        ],
      },
      {
        h: "Les obligations locales",
        p: [
          "Déclaration du meublé de tourisme, numéro d'enregistrement, taxe de séjour : vérifiez les règles en vigueur auprès de la mairie d'Antibes Juan-les-Pins et de la Communauté d'agglomération Sophia Antipolis.",
        ],
      },
    ],
    faq: [
      {
        q: "Puis-je gérer une villa et plusieurs appartements dans le même compte ?",
        a: "Oui. Chaque logement a son calendrier, ses missions de ménage et ses statistiques, le tout réuni dans un seul tableau de bord.",
      },
      ...COMMON_FAQ,
    ],
  },
  {
    slug: "logiciel-gestion-locative/monaco",
    city: "Monaco",
    title: "Logiciel de gestion locative pour Monaco",
    description:
      "Gestion de locations à Monaco : réservations centralisées, équipes coordonnées et voyageurs internationaux pendant le Grand Prix et le Yacht Show. Essai 14 jours.",
    eyebrow: "Principauté de Monaco",
    h1: "Gérer des locations à Monaco avec un niveau de service premium",
    lead:
      "Grand Prix, Monaco Yacht Show, clientèle internationale : Host Pro vous aide à offrir un accueil irréprochable, de la réservation au départ.",
    highlights: [
      { t: "Événements majeurs", d: "Un calendrier unique pour gérer les pics de demande." },
      { t: "Service haut de gamme", d: "Ménages et préparation suivis logement par logement." },
      { t: "Clientèle internationale", d: "Tous les échanges voyageurs centralisés." },
    ],
    sections: [
      {
        h: "Des temps forts qui ne laissent pas de place à l'erreur",
        p: [
          "Le Grand Prix de Formule 1 au printemps, le Monaco Yacht Show en septembre et de nombreux événements internationaux attirent une clientèle exigeante sur des dates très courtes. Chaque détail compte : arrivée, propreté, réactivité.",
          "Host Pro vous donne une vue claire des arrivées, des logements prêts et des missions en cours, et réunit vos échanges voyageurs au même endroit.",
        ],
      },
      {
        h: "Pour les gestionnaires entre Monaco et la Riviera",
        p: [
          "Beaucoup de gestionnaires opèrent à la fois en Principauté et dans les communes voisines (Beausoleil, Cap-d'Ail, Roquebrune-Cap-Martin, Menton). Host Pro centralise l'ensemble de votre parc, quel que soit le lieu.",
          "Les statistiques par logement et la comptabilité intégrée facilitent le reporting auprès des propriétaires.",
        ],
      },
      {
        h: "Un cadre réglementaire propre à la Principauté",
        p: [
          "Monaco dispose de sa propre législation sur la location de logements, distincte du droit français. Avant toute mise en location, renseignez-vous auprès des services compétents du Gouvernement Princier : Host Pro est un outil de gestion et ne remplace pas un conseil juridique.",
        ],
      },
    ],
    faq: [
      {
        q: "Host Pro est-il disponible pour des logements à Monaco ?",
        a: "Oui, Host Pro est un logiciel en ligne utilisable pour des logements situés à Monaco comme en France. La conformité à la réglementation monégasque reste de votre responsabilité.",
      },
      ...COMMON_FAQ,
    ],
  },
];

export const CONCIERGERIE_PAGE: SeoPage = {
  slug: "logiciel-conciergerie-airbnb",
  title: "Logiciel pour conciergerie Airbnb et location courte durée",
  description:
    "Le logiciel des conciergeries Airbnb : calendriers synchronisés, ménages assignés, équipe, relevés propriétaires et statistiques. Essai 14 jours sans carte.",
  eyebrow: "Conciergeries · Côte d'Azur & Monaco",
  h1: "Le logiciel des conciergeries Airbnb qui veulent grandir sereinement",
  lead:
    "Plus de logements, plus de propriétaires, plus de prestataires : Host Pro remplace les tableurs et les groupes WhatsApp par un seul outil.",
  highlights: [
    { t: "Multi-propriétaires", d: "Relevés propriétaires et factures générés chaque mois." },
    { t: "Équipe & prestataires", d: "Accès par rôle et missions de ménage assignées." },
    { t: "Multi-plateformes", d: "Airbnb, Booking.com et Vrbo dans un même calendrier." },
  ],
  sections: [
    {
      h: "Les défis d'une conciergerie en croissance",
      p: [
        "Au-delà de quelques logements, les tableurs ne suivent plus : doubles réservations, ménages oubliés, messages éparpillés, relevés propriétaires faits à la main en fin de mois.",
        "Host Pro réunit tout cela : un calendrier commun à toutes vos plateformes, une mission de ménage créée à chaque départ, une boîte de messages unique et une comptabilité qui prépare relevés, commissions et factures.",
      ],
    },
    {
      h: "Une équipe alignée, des propriétaires rassurés",
      p: [
        "Invitez vos collaborateurs et prestataires, donnez à chacun le bon niveau d'accès et suivez l'avancement des missions. Vos propriétaires reçoivent des relevés clairs, et vous gardez la main sur les chiffres grâce aux statistiques par logement.",
      ],
    },
    {
      h: "Pensé pour la Côte d'Azur et Monaco",
      p: [
        "Host Pro est conçu sur la Riviera, là où la saisonnalité, les grands événements et la clientèle internationale imposent une organisation sans faille, pour les hôtes et conciergeries de Nice, Cannes, Antibes, Monaco et des communes voisines.",
      ],
    },
  ],
  faq: [
    {
      q: "Combien de logements puis-je gérer ?",
      a: "Le plan Pro couvre jusqu'à 20 logements et 10 membres d'équipe. Au-delà, le plan Entreprise est construit selon la taille de votre parc.",
    },
    ...COMMON_FAQ,
  ],
};

export const ALL_SEO_PAGES: SeoPage[] = [...CITY_PAGES, CONCIERGERIE_PAGE];
