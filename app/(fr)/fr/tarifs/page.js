import PricingPage from "@/components/site/PricingPage";
import { fontClass } from "@/components/site/fonts";
import { pricingJsonLd, pricingMetadata } from "@/lib/pricingSeo";

export const metadata = pricingMetadata("fr");
export const viewport = { themeColor: "#faf8f5" };

export default function TarifsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd("fr")) }} />
      <PricingPage lang="fr" fontClass={fontClass} />
    </>
  );
}
