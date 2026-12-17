import { plans, vatRatePercent } from "@/data/plans";
import { pricing, pricingPath } from "@/lib/content.pricing";
import { homePath } from "@/lib/content.site";
import { siteUrl } from "@/lib/site";

export function pricingMetadata(lang) {
  const t = pricing[lang];
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: pricingPath[lang], languages: { ...pricingPath, "x-default": pricingPath.he } },
    openGraph: {
      type: "website",
      locale: { fr: "fr_FR", he: "he_IL", en: "en_US" }[lang],
      siteName: "Mazaly Digital",
      title: t.metaTitle,
      description: t.metaDescription,
      url: `${siteUrl}${pricingPath[lang]}`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Mazaly Digital" }],
    },
    twitter: { card: "summary_large_image", title: t.metaTitle, description: t.metaDescription, images: ["/og-image.png"] },
  };
}

export function pricingJsonLd(lang) {
  const t = pricing[lang];
  const url = `${siteUrl}${pricingPath[lang]}`;
  const spec = (plan, amount, extra) => ({
    ...extra,
    ...(plan.from ? { minPrice: amount } : { price: amount }),
    priceCurrency: "ILS",
    valueAddedTaxIncluded: false,
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Mazaly Digital", item: `${siteUrl}${homePath[lang] || "/"}` },
          { "@type": "ListItem", position: 2, name: t.navLabel, item: url },
        ],
      },
      ...plans.map((plan) => ({
        "@type": "Service",
        name: `${t.plans[plan.id].name} — Mazaly Digital`,
        description: `${t.plans[plan.id].desc} (${t.vatLongOff}, ${vatRatePercent}%)`,
        provider: { "@id": `${siteUrl}/#organization` },
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: "ILS",
          priceSpecification: [
            spec(plan, plan.setup, { "@type": "UnitPriceSpecification", name: t.setup }),
            ...(plan.monthly ? [spec(plan, plan.monthly, { "@type": "UnitPriceSpecification", name: t.monthly, billingDuration: 1, unitCode: "MON" })] : []),
          ],
        },
      })),
      {
        "@type": "FAQPage",
        mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
