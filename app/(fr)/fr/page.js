import SiteHome from "@/components/site/SiteHome";
import { fontClass } from "@/components/site/fonts";
import { siteContent } from "@/lib/content.site";
import { siteUrl } from "@/lib/site";

export const viewport = { themeColor: "#faf8f5" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/fr` }],
    },
    {
      "@type": "ItemList",
      itemListElement: siteContent.fr.universes.items.map((u, i) => ({
        "@type": "Service",
        position: i + 1,
        name: u.title,
        description: u.text,
        provider: { "@id": `${siteUrl}/#organization` },
      })),
    },
  ],
};

export default function HomeFR() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHome lang="fr" fontClass={fontClass} />
    </>
  );
}
