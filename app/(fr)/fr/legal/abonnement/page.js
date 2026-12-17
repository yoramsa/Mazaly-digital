import LegalLayout from "@/components/LegalLayout";
import { formatPrice, hourlyRate, plans, startingPrice, vatRatePercent } from "@/data/plans";
import { emailDisplay, whatsappDisplay } from "@/lib/site";

export const metadata = {
  title: "Mazaly Digital | Conditions d'abonnement",
  alternates: { canonical: "/fr/legal/abonnement", languages: { he: "/legal/manuy", fr: "/fr/legal/abonnement" } },
  robots: { index: true, follow: true },
};

const [, business, signature] = plans;

export default function AbonnementPage() {
  return (
    <LegalLayout lang="fr" homeHref="/fr" path="/fr/legal/abonnement" title="Conditions d'abonnement" updated="Dernière mise à jour : décembre 2026">
      <h2 className="legal-h2">Structure du paiement</h2>
      <p className="legal-p">Chaque projet comprend un prix de création, payé une seule fois, à partir de {formatPrice(startingPrice)} hors TVA ({vatRatePercent} %). La création est payée à 50 % à la commande et à 50 % avant la mise en ligne. Les prix de chaque offre sont affichés sur la <a href="/fr/tarifs">page Tarifs</a> ; le devis accepté fixe le montant définitif.</p>

      <h2 className="legal-h2">Offre Start : sans abonnement mensuel</h2>
      <p className="legal-p">Aucun abonnement mensuel n'est obligatoire. L'hébergement est inclus la première année. Le nom de domaine est facturé en plus. Le renouvellement annuel de l'hébergement et du domaine est facturé selon les frais réels. La maintenance et l'assistance récurrentes ne sont pas comprises.</p>

      <h2 className="legal-h2">Offres Business et Signature : abonnement</h2>
      <p className="legal-p">L'abonnement est de {formatPrice(business.monthly)} par mois pour Business et à partir de {formatPrice(signature.monthly)} par mois pour Signature, hors TVA, facturé à partir du début du service. Il couvre l'hébergement, la maintenance, la sécurité, les sauvegardes et l'assistance, selon le périmètre de chaque offre. Il ne comprend ni modifications ni assistance illimitées.</p>

      <h2 className="legal-h2">Modifications et services externes</h2>
      <p className="legal-p">Les modifications supplémentaires réalisées par nous sont facturées {formatPrice(hourlyRate)} par heure, hors TVA, après votre accord. Le nom de domaine et les services externes (paiement en ligne, envoi de SMS, licences) sont facturés en plus.</p>

      <h2 className="legal-h2">Durée d'engagement</h2>
      <p className="legal-p">L'abonnement Business ou Signature est sans engagement de durée et sans frais de sortie.</p>

      <h2 className="legal-h2">Délais de livraison</h2>
      <p className="legal-p">Le délai estimé est précisé dans le devis de chaque projet, et démarre après un échange de cadrage et la validation écrite du devis. Le délai réel dépend de la remise à temps des contenus et validations par le client.</p>

      <h2 className="legal-h2">Propriété du site et du système</h2>
      <p className="legal-p">Le site, le contenu et le code construits pour vous vous appartiennent dès le paiement complet de l'installation. La propriété du code ne dépend d'aucun abonnement.</p>

      <h2 className="legal-h2">Fin de l'abonnement</h2>
      <p className="legal-p">Si l'abonnement prend fin, l'hébergement, les sauvegardes, la sécurité et les mises à jour courantes s'arrêtent. Nous vous remettons gratuitement vos fichiers et vos données. L'aide à l'installation du site sur un autre hébergement est facturée {formatPrice(hourlyRate)} par heure, hors TVA, sur devis accepté.</p>

      <h2 className="legal-h2">Contact</h2>
      <p className="legal-p">Pour toute question sur l'abonnement : WhatsApp {whatsappDisplay}, e-mail {emailDisplay}.</p>
    </LegalLayout>
  );
}
