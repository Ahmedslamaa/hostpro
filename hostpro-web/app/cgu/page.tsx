import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";
import { FileText, UserCheck, CreditCard, ShieldCheck, Server, Scale, Ban, Mail } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/cgu" },
  title: "Conditions générales d'utilisation",
  description: "Règles d'utilisation de la plateforme Host Pro.",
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

const B = ({ children }: { children: React.ReactNode }) => <strong className="text-[#2A0E1B]">{children}</strong>;

export default function CguPage() {
  return (
    <div className="min-h-screen bg-[#F5EAEC]">
      <header className="bg-white border-b border-[#F2DDDF] px-8 py-5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <LogoMark variant="light" size="md" />
          <Link href="/" className="text-sm text-[#8A6B76] hover:text-[#2A0E1B] transition-colors font-medium">← Retour au site</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-8 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-[#2A0E1B] tracking-tight mb-3">Conditions générales d&apos;utilisation</h1>
          <p className="text-[#8A6B76]">Dernière mise à jour : <B>8 décembre 2026</B></p>
        </div>

        <div className="bg-white rounded-2xl border border-[#F2DDDF] shadow-sm p-8">
          <Section icon={FileText} title="1. Objet">
            <p>Les présentes conditions encadrent l&apos;utilisation de <B>Host Pro</B> (hostpro.fr), logiciel en ligne de gestion de locations saisonnières : calendrier, réservations, synchronisation des plateformes de location, messagerie voyageurs, ménages, tarification et outils de pilotage.</p>
            <p>Créer un compte vaut acceptation des présentes conditions et de la <Link href="/privacy" className="text-[#C51950] hover:underline">politique de confidentialité</Link>.</p>
          </Section>

          <Section icon={UserCheck} title="2. Compte et accès">
            <p>Le compte est réservé à un usage professionnel ou à la gestion de vos propres locations. Vous vous engagez à fournir des informations exactes et à garder vos identifiants confidentiels. Toute action réalisée depuis votre compte est réputée faite par vous.</p>
            <p>Le titulaire du compte peut inviter des membres d&apos;équipe et leur attribuer un rôle (administrateur, gestionnaire, lecteur). Il reste responsable de leur usage.</p>
          </Section>

          <Section icon={CreditCard} title="3. Essai, abonnement et prix">
            <p>Un essai gratuit de <B>14 jours</B>, sans carte bancaire, permet de découvrir le service. À son terme, vos données restent consultables mais leur modification nécessite un abonnement.</p>
            <p>Les offres et leurs prix sont ceux affichés sur hostpro.fr au moment de la souscription. Host Pro ne prélève <B>aucune commission</B> sur vos réservations. L&apos;abonnement est mensuel et sans engagement de durée.</p>
          </Section>

          <Section icon={ShieldCheck} title="4. Vos données">
            <p>Vous restez propriétaire des données que vous saisissez (logements, réservations, voyageurs, documents). Host Pro les traite uniquement pour fournir le service, dans les conditions décrites dans la politique de confidentialité.</p>
            <p>Lorsque vous enregistrez des données de voyageurs, vous êtes responsable de leur collecte licite et de l&apos;information des personnes concernées ; Host Pro agit alors comme sous-traitant.</p>
          </Section>

          <Section icon={Server} title="5. Disponibilité du service">
            <p>Host Pro met en œuvre des moyens raisonnables pour assurer l&apos;accès au service et la sécurité des données, sans garantie de disponibilité permanente. Des interruptions peuvent survenir pour maintenance ou en cas d&apos;incident chez nos prestataires techniques.</p>
            <p>La synchronisation avec les plateformes tierces (Airbnb, Booking.com, Vrbo…) dépend de leurs flux et de leurs délais de mise à jour : vérifiez vos disponibilités sur ces plateformes en cas de doute.</p>
          </Section>

          <Section icon={Scale} title="6. Responsabilité">
            <p>Host Pro est un outil d&apos;aide à la gestion. Les décisions prises à partir du service (prix, acceptation de réservations, communications aux voyageurs) relèvent de votre responsabilité. Les suggestions automatiques, notamment de tarification, sont indicatives.</p>
            <p>La responsabilité de Host Pro ne peut être engagée qu&apos;en cas de faute prouvée et est limitée aux sommes versées au titre des douze derniers mois d&apos;abonnement.</p>
          </Section>

          <Section icon={Ban} title="7. Usages interdits et propriété intellectuelle">
            <p>Sont interdits : l&apos;accès non autorisé aux données d&apos;autres comptes, le contournement des mesures de sécurité, l&apos;extraction automatisée du site, la revente du service sans accord, et tout usage illicite.</p>
            <p>La marque, les textes, les visuels et l&apos;interface de Host Pro sont protégés. Toute reproduction, même partielle, est interdite sans autorisation écrite.</p>
          </Section>

          <Section icon={Mail} title="8. Résiliation, droit applicable et contact">
            <p>Vous pouvez cesser d&apos;utiliser le service à tout moment. Host Pro peut suspendre un compte en cas de manquement grave aux présentes conditions.</p>
            <p>Les présentes conditions sont soumises au droit français. Pour toute question : <a href="mailto:contact@hostpro.fr" className="text-[#C51950] hover:underline">contact@hostpro.fr</a>.</p>
          </Section>
        </div>
      </main>
    </div>
  );
}
