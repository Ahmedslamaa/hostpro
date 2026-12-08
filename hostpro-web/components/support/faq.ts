import { PLANS } from "@/lib/plans";

/**
 * Base de connaissances de l'assistant Host Pro.
 * Réponses prêtes, rédigées à partir du fonctionnement réel de la plateforme.
 * `keywords` sert à retrouver la bonne réponse quand l'utilisateur écrit librement.
 */
export interface FaqItem {
  id: string;
  cat: string;
  q: string;
  a: string;
  keywords: string[];
  link?: { href: string; label: string };
}

export const CATEGORIES = [
  { id: "start", label: "Bien démarrer" },
  { id: "resa", label: "Réservations & calendrier" },
  { id: "channels", label: "Airbnb, Booking, Abritel" },
  { id: "ops", label: "Ménage, messages, équipe" },
  { id: "money", label: "Prix & comptabilité" },
  { id: "plan", label: "Abonnement & essai" },
  { id: "account", label: "Compte & sécurité" },
  { id: "crowd", label: "Crowdfunding" },
];

const s = PLANS.starter, p = PLANS.pro;

export const FAQ: FaqItem[] = [
  // ── Bien démarrer ──
  { id: "what", cat: "start", q: "Qu'est-ce que Host Pro ?",
    a: "Host Pro est une plateforme de gestion de locations saisonnières, pensée pour les hôtes et les conciergeries de la Côte d'Azur. Elle réunit au même endroit vos réservations, vos calendriers Airbnb/Booking/Abritel, les messages voyageurs, les ménages, les prix et la comptabilité. Une réservation arrive : le calendrier se bloque, le ménage se planifie et le relevé du mois se complète.",
    keywords: ["host pro", "c'est quoi", "concept", "plateforme", "fonctionne", "principe", "a quoi sert", "presentation"] },
  { id: "first-steps", cat: "start", q: "Par où commencer ?",
    a: "En 3 étapes :\n1. Ajoutez votre premier logement (Propriétés → « Ajouter un bien »).\n2. Connectez ses calendriers Airbnb, Booking ou Abritel (Intégrations).\n3. Activez une automatisation, par exemple le ménage automatique après chaque réservation.\nVotre tableau de bord se remplit ensuite tout seul.",
    keywords: ["commencer", "debut", "demarrer", "premier", "premiers pas", "configurer", "installation", "guide", "tutoriel"],
    link: { href: "/properties/new", label: "Ajouter un logement" } },
  { id: "add-property", cat: "start", q: "Comment ajouter un logement ?",
    a: "Allez dans Propriétés puis cliquez sur « Ajouter un bien ». Renseignez le nom, l'adresse, la capacité et le prix par nuit, puis ajoutez vos photos. Le nombre de logements dépend de votre offre (jusqu'à 5 en Starter, 20 en Pro, illimité en Enterprise).",
    keywords: ["ajouter", "logement", "bien", "propriete", "appartement", "villa", "creer un bien", "nouveau bien"],
    link: { href: "/properties/new", label: "Ajouter un bien" } },

  // ── Réservations ──
  { id: "new-resa", cat: "resa", q: "Comment créer une réservation ?",
    a: "Cliquez sur « + Nouvelle réservation » en haut de l'écran. Choisissez le logement, les dates, le voyageur et le montant. Les réservations venant d'Airbnb, Booking ou Abritel arrivent automatiquement si leurs calendriers sont connectés.",
    keywords: ["creer", "reservation", "ajouter reservation", "nouvelle reservation", "saisir", "reserver", "booking direct"],
    link: { href: "/reservations/new", label: "Nouvelle réservation" } },
  { id: "block", cat: "resa", q: "Comment bloquer des dates ?",
    a: "Ouvrez le Calendrier unifié et cliquez sur « Bloquer les dates ». Choisissez le logement et la période : elle devient indisponible, et le blocage est repris par le lien de calendrier Host Pro que vous avez donné aux plateformes.",
    keywords: ["bloquer", "dates", "indisponible", "fermer", "travaux", "vacances", "calendrier"],
    link: { href: "/calendar", label: "Ouvrir le calendrier" } },
  { id: "double", cat: "resa", q: "Comment éviter les doubles réservations ?",
    a: "Connectez tous les calendriers de chaque logement dans Intégrations, dans les deux sens : importez le lien de chaque plateforme dans Host Pro, et collez le lien d'export Host Pro dans chaque plateforme. Les synchronisations iCal ne sont pas instantanées : en période chargée, utilisez le bouton « Sync » pour forcer une mise à jour.",
    keywords: ["double", "doublon", "overbooking", "surreservation", "conflit", "deux reservations", "chevauchement"],
    link: { href: "/integrations", label: "Voir les intégrations" } },
  { id: "cancel-resa", cat: "resa", q: "Comment modifier ou annuler une réservation ?",
    a: "Dans Réservations, ouvrez la réservation concernée : vous pouvez modifier les dates, le montant ou le statut, ou l'annuler. Pour une réservation venant d'Airbnb ou Booking, faites aussi la modification sur la plateforme d'origine : c'est elle qui fait foi.",
    keywords: ["modifier", "annuler", "annulation", "changer", "dates", "supprimer reservation"],
    link: { href: "/reservations", label: "Mes réservations" } },

  // ── Canaux ──
  { id: "connect", cat: "channels", q: "Comment connecter Airbnb, Booking ou Abritel ?",
    a: "Allez dans Intégrations → « Ajouter une intégration ». Collez le lien d'export iCal de votre annonce (Airbnb : Calendrier → Disponibilités → Exporter le calendrier ; Booking : Tarifs et disponibilités → Synchroniser les calendriers). Puis copiez le lien d'export Host Pro et collez-le dans la plateforme, pour que la synchronisation marche dans les deux sens.",
    keywords: ["connecter", "airbnb", "booking", "abritel", "vrbo", "ical", "synchroniser", "lier", "importer", "channel", "integration"],
    link: { href: "/integrations", label: "Ouvrir les intégrations" } },
  { id: "sync-fail", cat: "channels", q: "Ma synchronisation ne fonctionne pas",
    a: "Vérifiez trois points :\n1. Le lien iCal est complet et commence par https://.\n2. Il correspond au bon logement.\n3. L'annonce est active sur la plateforme.\nCliquez ensuite sur « Sync » dans Intégrations. Si l'erreur continue, faites une réclamation depuis cet assistant en indiquant la plateforme et le logement : nous regardons votre cas.",
    keywords: ["sync", "synchronisation", "marche pas", "erreur", "ne fonctionne pas", "bug", "probleme", "plus a jour", "pas mis a jour"],
    link: { href: "/integrations", label: "Vérifier mes intégrations" } },
  { id: "channel-limit", cat: "channels", q: "Combien de calendriers puis-je connecter ?",
    a: `Par logement : ${s.features.ical_feeds_limit} calendriers synchronisés en Starter, ${p.features.ical_feeds_limit} en Pro, et sans limite en Enterprise.`,
    keywords: ["combien", "limite", "calendriers", "nombre", "plateformes", "maximum"] },

  // ── Opérations ──
  { id: "cleaning", cat: "ops", q: "Comment automatiser les ménages ?",
    a: "Dans Automatisation, créez une règle « Réservation confirmée → Créer une tâche de ménage ». Chaque nouvelle réservation crée alors sa tâche de ménage, visible dans Tâches, que vous pouvez assigner à un membre de l'équipe.",
    keywords: ["menage", "nettoyage", "automatiser", "automatisation", "tache", "femme de menage", "linge", "workflow"],
    link: { href: "/automation", label: "Créer une automatisation" } },
  { id: "messages", cat: "ops", q: "Comment gérer les messages des voyageurs ?",
    a: "La page Messages rassemble vos conversations dans une seule boîte. Vous y lisez, répondez et marquez les conversations comme traitées. Les messages non lus apparaissent en premier.",
    keywords: ["message", "messagerie", "voyageur", "repondre", "conversation", "inbox", "client"],
    link: { href: "/messages", label: "Ouvrir les messages" } },
  { id: "team", cat: "ops", q: "Comment inviter un membre de l'équipe ?",
    a: `Allez dans Équipe → « Inviter un membre », puis choisissez son rôle (administrateur, gestionnaire ou lecture seule). Nombre de membres : ${s.features.team_members_limit} en Starter, ${p.features.team_members_limit} en Pro, illimité en Enterprise.`,
    keywords: ["equipe", "inviter", "membre", "collaborateur", "employe", "acces", "role", "utilisateur"],
    link: { href: "/team", label: "Gérer l'équipe" } },

  // ── Argent ──
  { id: "pricing-ai", cat: "money", q: "Comment fonctionne la tarification IA ?",
    a: "La page Tarification IA propose un prix par nuit pour chaque logement, selon votre prix de base, vos prix minimum et maximum, la saison et la demande. Vous gardez la main : les suggestions s'appliquent seulement si vous les validez. Disponible à partir de l'offre Pro.",
    keywords: ["prix", "tarif", "tarification", "dynamique", "ia", "intelligent", "augmenter", "prix par nuit"],
    link: { href: "/pricing", label: "Voir la tarification" } },
  { id: "accounting", cat: "money", q: "Comment suivre mes revenus et dépenses ?",
    a: "La page Comptabilité affiche vos revenus de réservations, vos dépenses (ménage, entretien, factures…) et le résultat par période. Ajoutez vos dépenses au fil de l'eau, puis exportez le tout en CSV pour votre comptable.",
    keywords: ["comptabilite", "revenus", "depenses", "export", "csv", "comptable", "chiffre", "benefice", "resultat"],
    link: { href: "/accounting", label: "Ouvrir la comptabilité" } },

  // ── Abonnement ──
  { id: "trial", cat: "plan", q: "Comment fonctionne l'essai gratuit ?",
    a: "Vous profitez de 14 jours d'essai gratuit, sans carte bancaire. À la fin de l'essai, vos données restent consultables : choisissez une offre pour continuer à les modifier. Aucun prélèvement n'a lieu sans votre accord.",
    keywords: ["essai", "gratuit", "trial", "14 jours", "fin essai", "carte bancaire", "expire"] },
  { id: "plans", cat: "plan", q: "Quelles sont les offres et les prix ?",
    a: `• Starter : ${s.price} €/mois, jusqu'à ${s.features.properties_limit} logements et ${s.features.team_members_limit} membres.\n• Pro : ${p.price} €/mois, jusqu'à ${p.features.properties_limit} logements, avec tarification IA, statistiques avancées et comptabilité (assistant IA conversationnel en cours d'activation).\n• Enterprise : sur devis, logements et équipe illimités, support prioritaire.\nAucune commission n'est prise sur vos réservations.`,
    keywords: ["prix", "offre", "abonnement", "tarif", "starter", "pro", "enterprise", "combien coute", "cout", "plan"],
    link: { href: "/settings/billing", label: "Voir les offres" } },
  { id: "cancel-plan", cat: "plan", q: "Comment changer d'offre ou résilier ?",
    a: "Rendez-vous dans Paramètres → Abonnement. Vous pouvez y changer d'offre ou résilier : c'est sans engagement. Vos données restent consultables après la résiliation.",
    keywords: ["resilier", "resiliation", "changer offre", "annuler abonnement", "arreter", "desabonner", "upgrade", "downgrade"],
    link: { href: "/settings/billing", label: "Gérer mon abonnement" } },

  // ── Compte ──
  { id: "password", cat: "account", q: "J'ai oublié mon mot de passe",
    a: "Sur la page de connexion, cliquez sur « Mot de passe oublié ? » et saisissez votre e-mail. Vous recevrez un lien pour en choisir un nouveau. Pensez à vérifier vos courriers indésirables.",
    keywords: ["mot de passe", "oublie", "password", "connexion", "connecter", "reinitialiser", "acces compte"],
    link: { href: "/forgot-password", label: "Réinitialiser mon mot de passe" } },
  { id: "security", cat: "account", q: "Mes données sont-elles protégées ?",
    a: "Chaque compte est cloisonné : un utilisateur ne voit que les logements et réservations de son espace. Les connexions sont chiffrées (HTTPS) et les mots de passe ne sont jamais stockés en clair (ils sont hachés). Comme pour tout service en ligne, utilisez un mot de passe unique et solide.",
    keywords: ["securite", "donnees", "protection", "rgpd", "confidentialite", "prive", "pirate"],
    link: { href: "/privacy", label: "Politique de confidentialité" } },
  { id: "contact", cat: "account", q: "Comment contacter l'équipe Host Pro ?",
    a: "Écrivez-nous à contact@hostpro.fr, ou faites une réclamation directement depuis cet assistant : elle est enregistrée et traitée par notre équipe.",
    keywords: ["contact", "contacter", "support", "aide", "humain", "joindre", "email", "telephone", "conseiller"] },

  // ── Crowdfunding ──
  { id: "crowd", cat: "crowd", q: "Qu'est-ce que le crowdfunding Host Pro ?",
    a: "C'est un projet de co-investissement : des investisseurs de la région achètent ensemble des biens de location saisonnière sur la Côte d'Azur. Host Pro les gère, et les revenus locatifs nets sont partagés au prorata des parts. Les premiers projets sont en préparation : inscrivez-vous sur la liste d'attente. Investir comporte des risques, dont la perte en capital. Les revenus ne sont pas garantis.",
    keywords: ["crowdfunding", "investir", "investir dans", "acheter ensemble", "copropriete", "devenir investisseur", "investissement", "investisseur", "financement", "participatif", "co-investissement", "parts", "rendement"],
    link: { href: "/crowdfunding", label: "Découvrir le projet" } },
];

/** Normalise un texte : minuscules, sans accents ni ponctuation. */
export function norm(t: string): string {
  return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}

const STOP = new Set(["le", "la", "les", "un", "une", "des", "de", "du", "et", "a", "au", "aux", "en", "pour", "sur", "mon", "ma", "mes", "je", "j", "comment", "est", "ce", "que", "qui", "quoi", "il", "on", "pas", "ne", "faire", "peux", "puis", "veux", "avec", "dans", "par", "vous", "votre", "vos"]);

/** Retrouve les réponses les plus proches d'une question libre. */
export function searchFaq(query: string, limit = 3): FaqItem[] {
  const qn = norm(query);
  const words = qn.split(" ").filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return [];
  const scored = FAQ.map((f) => {
    let score = 0;
    for (const k of f.keywords) {
      const kn = norm(k);
      if (qn.includes(kn)) score += kn.includes(" ") ? 4 : 3;
    }
    const hay = norm(f.q + " " + f.keywords.join(" "));
    for (const w of words) if (hay.includes(w.slice(0, Math.max(4, w.length - 2)))) score += 1;
    return { f, score };
  }).filter((x) => x.score >= 2).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.f);
}
