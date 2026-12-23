import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";
import { Shield, Lock, Eye, Database, Server, Globe, Mail } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/privacy" },
  title: "Politique de confidentialité",
  description: "Comment Host Pro collecte, utilise et protège vos données personnelles.",
};

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-[#C51950]/10 rounded-lg flex items-center justify-center">
          <Icon size={16} className="text-[#C51950]" />
        </div>
        <h2 className="text-lg font-bold text-[#2A0E1B]">{title}</h2>
      </div>
      <div className="text-sm text-[#8A6B76] leading-relaxed space-y-3 pl-11">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5EAEC]">
      {/* Header */}
      <header className="bg-white border-b border-[#F2DDDF] px-8 py-5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <LogoMark variant="light" size="md" />
          <Link href="/" className="text-sm text-[#8A6B76] hover:text-[#2A0E1B] transition-colors font-medium">
            ← Retour au site
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-8 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full">
              RGPD · Vos droits expliqués
            </span>
          </div>
          <h1 className="text-3xl font-black text-[#2A0E1B] tracking-tight mb-3">Politique de confidentialité</h1>
          <p className="text-[#8A6B76]">
            Dernière mise à jour : <strong className="text-[#2A0E1B]">8 décembre 2026</strong>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#F2DDDF] shadow-sm p-8">

          <Section icon={Shield} title="1. Qui sommes-nous ?">
            <p>
              <strong className="text-[#2A0E1B]">HOST PRO</strong> est une plateforme SaaS de gestion locative
              destinée aux hôtes et conciergeries de locations saisonnières, accessible sur hostpro.fr.
            </p>
            <p>
              <strong className="text-[#2A0E1B]">DPO (Délégué à la Protection des Données) :</strong>{" "}
              <a href="mailto:dpo@hostpro.fr" className="text-[#C51950] hover:underline">dpo@hostpro.fr</a>
            </p>
          </Section>

          <Section icon={Database} title="2. Données collectées">
            <p>Nous collectons uniquement les données strictement nécessaires à la fourniture du service :</p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li><strong className="text-[#2A0E1B]">Compte :</strong> nom, adresse email, mot de passe hashé (bcrypt)</li>
              <li><strong className="text-[#2A0E1B]">Propriétés :</strong> adresses, descriptions, photos, tarifs</li>
              <li><strong className="text-[#2A0E1B]">Réservations :</strong> nom du voyageur, email, téléphone, dates</li>
              <li><strong className="text-[#2A0E1B]">Usage :</strong> logs de connexion, adresse IP, user-agent (sécurité)</li>
              <li><strong className="text-[#2A0E1B]">Analytics :</strong> pages visitées (anonymisé, si consentement)</li>
            </ul>
            <p>
              Nous ne collectons <strong className="text-[#2A0E1B]">jamais</strong> de données bancaires,
              numéros de carte, ou documents d'identité via notre interface.
            </p>
          </Section>

          <Section icon={Eye} title="3. Pourquoi utilisons-nous vos données ?">
            <ul className="list-disc pl-4 space-y-1.5">
              <li>Fournir et sécuriser l'accès à votre espace HOST PRO (base légale : <em>exécution du contrat</em>)</li>
              <li>Vous envoyer des notifications de service essentielles (base légale : <em>intérêt légitime</em>)</li>
              <li>Améliorer la plateforme via analytics anonymisés (base légale : <em>consentement</em>)</li>
              <li>Respecter nos obligations légales comptables et fiscales (base légale : <em>obligation légale</em>)</li>
            </ul>
          </Section>

          <Section icon={Server} title="4. Hébergement et transferts de données">
            <p>
              La plateforme s&apos;appuie sur des prestataires techniques reconnus, qui agissent comme sous-traitants au sens du RGPD :
            </p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li><strong className="text-[#2A0E1B]">Application :</strong> Vercel Inc. (États-Unis), hébergement et diffusion du site</li>
              <li><strong className="text-[#2A0E1B]">Base de données :</strong> Neon (PostgreSQL managé sur Amazon Web Services, région us-east-1, États-Unis), chiffrée au repos et en transit</li>
            </ul>
            <p>
              Ces prestataires étant situés hors de l&apos;Union européenne, les transferts sont encadrés par leurs accords de traitement des données (DPA) fondés sur les clauses contractuelles types de la Commission européenne.
              Une migration de l&apos;hébergement vers une région européenne est prévue.
            </p>
          </Section>

          <Section icon={Lock} title="5. Sécurité des données">
            <ul className="list-disc pl-4 space-y-1.5">
              <li>Connexions chiffrées (HTTPS obligatoire, HSTS)</li>
              <li>Mots de passe hachés avec bcrypt, jamais stockés en clair</li>
              <li>Sessions par cookies httpOnly à durée courte, renouvelables et révocables</li>
              <li>Cloisonnement strict des données entre comptes clients</li>
              <li>Protection CSRF, en-têtes de sécurité HTTP (CSP, HSTS, X-Frame-Options)</li>
              <li>Limitation des tentatives de connexion, d&apos;inscription et de réinitialisation</li>
              <li>Journal d&apos;audit des actions sensibles</li>
              <li>Sauvegardes et restauration à un instant donné assurées par l&apos;hébergeur de la base de données</li>
            </ul>
            <p>Aucun système n&apos;est invulnérable : en cas de violation de données, nous nous engageons à notifier la CNIL et les personnes concernées dans les conditions prévues par le RGPD.</p>
          </Section>

          <Section icon={Globe} title="6. Vos droits RGPD">
            <p>Conformément au RGPD (Art. 15 à 22), vous disposez des droits suivants :</p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li><strong className="text-[#2A0E1B]">Accès :</strong> obtenir une copie de vos données</li>
              <li><strong className="text-[#2A0E1B]">Rectification :</strong> corriger des données inexactes</li>
              <li><strong className="text-[#2A0E1B]">Suppression :</strong> demander l'effacement de votre compte</li>
              <li><strong className="text-[#2A0E1B]">Portabilité :</strong> exporter vos données en JSON/CSV</li>
              <li><strong className="text-[#2A0E1B]">Opposition :</strong> vous opposer au traitement à des fins marketing</li>
              <li><strong className="text-[#2A0E1B]">Limitation :</strong> demander la suspension du traitement</li>
            </ul>
            <p>
              Pour exercer ces droits, contactez{" "}
              <a href="mailto:privacy@hostpro.fr" className="text-[#C51950] hover:underline">privacy@hostpro.fr</a>.
              Nous répondons dans un délai d&apos;un mois, conformément au RGPD. Vous pouvez également introduire une réclamation auprès de la{" "}
              <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-[#C51950] hover:underline">
                CNIL (www.cnil.fr)
              </a>.
            </p>
          </Section>

          <Section icon={Mail} title="7. Contact">
            <p>
              <strong className="text-[#2A0E1B]">Host Pro</strong> — hostpro.fr<br />
              DPO : <a href="mailto:dpo@hostpro.fr" className="text-[#C51950] hover:underline">dpo@hostpro.fr</a><br />
              Confidentialité : <a href="mailto:privacy@hostpro.fr" className="text-[#C51950] hover:underline">privacy@hostpro.fr</a>
            </p>
          </Section>
        </div>
      </main>
    </div>
  );
}
