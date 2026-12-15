import LegalLayout from "@/components/LegalLayout";
import { commitmentMonths, earlyExitMonths, formatPrice, hourlyRate, launch, plans, startingMonthly, startingPrice, vatRatePercent } from "@/data/plans";
import { emailDisplay, whatsappDisplay } from "@/lib/site";

export const metadata = {
  title: "Mazaly Digital | Conditions d'abonnement",
  alternates: { canonical: "/fr/legal/abonnement", languages: { he: "/legal/manuy", fr: "/fr/legal/abonnement" } },
  robots: { index: true, follow: true },
};

export default function AbonnementPage() {
  return (
    <LegalLayout lang="fr" homeHref="/fr" path="/fr/legal/abonnement" title="Conditions d'abonnement" updated="Dernière mise à jour : décembre 2026">
      <h2 className="legal-h2">Structure du paiement</h2>
      <p className="legal-p">Chaque projet comprend un prix de création, payé une seule fois, puis un abonnement mensuel. La création commence à {formatPrice(startingPrice)} et l'abonnement à {formatPrice(startingMonthly)} par mois, hors TVA ({vatRatePercent} %). Les prix de chaque offre sont affichés sur la <a href="/fr/tarifs">page Tarifs</a> ; le devis accepté fixe le montant définitif.</p>
      <p className="legal-p">La création est payée à 50 % à la commande et à 50 % avant la mise en ligne. L'abonnement est facturé chaque mois à partir du début du service.</p>

      <h2 className="legal-h2">Offre de lancement</h2>
      <p className="legal-p">Les {launch.spotsTotal} premiers clients de l'offre Business bénéficient d'une création à {formatPrice(launch.setup)} au lieu de {formatPrice(plans.find((p) => p.id === launch.planId).setup)}, en échange d'un avis vidéo. Elle couvre jusqu'à 5 pages et une série de retouches.</p>

      <h2 className="legal-h2">Modifications et services externes</h2>
      <p className="legal-p">Les modifications réalisées par nous après la mise en ligne sont facturées {formatPrice(hourlyRate)} par heure, hors TVA, après votre accord. Le nom de domaine et les services externes (paiement en ligne, envoi de SMS, licences) sont facturés en plus.</p>

      <h2 className="legal-h2">Durée d'engagement</h2>
      <p className="legal-p">L'abonnement mensuel implique un engagement de {commitmentMonths} mois à partir du début du service. Une résiliation anticipée entraîne des frais de sortie équivalents à {earlyExitMonths} mois d'abonnement.</p>

      <h2 className="legal-h2">Délais de livraison</h2>
      <p className="legal-p">Le délai estimé est précisé dans le devis de chaque projet, et démarre après un échange de cadrage et la validation écrite du devis. Le délai réel dépend de la remise à temps des contenus et validations par le client.</p>

      <h2 className="legal-h2">Propriété du site et du système</h2>
      <p className="legal-p">Le site, le contenu et le code construits pour vous vous appartiennent dès le paiement complet de l'installation. L'abonnement mensuel couvre l'hébergement, les sauvegardes, la sécurité et le support — il ne conditionne pas la propriété du code.</p>

      <h2 className="legal-h2">Fin de l'abonnement</h2>
      <p className="legal-p">Si l'abonnement prend fin (à l'issue de l'engagement ou après paiement des frais de sortie), l'hébergement, les sauvegardes, la sécurité et les mises à jour courantes s'arrêtent. Nous vous remettons gratuitement vos fichiers et vos données. L'aide à l'installation du site sur un autre hébergement est facturée {formatPrice(hourlyRate)} par heure, hors TVA, sur devis accepté.</p>

      <h2 className="legal-h2">Contact</h2>
      <p className="legal-p">Pour toute question sur l'abonnement : WhatsApp {whatsappDisplay}, e-mail {emailDisplay}.</p>
    </LegalLayout>
  );
}
