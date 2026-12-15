import PricingPage from "@/components/site/PricingPage";
import { fontClass } from "@/components/site/fonts";
import { pricingJsonLd, pricingMetadata } from "@/lib/pricingSeo";

export const metadata = pricingMetadata("he");
export const viewport = { themeColor: "#faf8f5" };

export default function MehirimPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd("he")) }} />
      <PricingPage lang="he" fontClass={fontClass} />
    </>
  );
}
