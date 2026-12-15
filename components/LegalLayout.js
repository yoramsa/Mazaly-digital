import SiteShell from "@/components/site/SiteShell";
import { ArrowLeft, ArrowRight } from "@/components/site/SiteIcons";
import { fontClass } from "@/components/site/fonts";
import { homePath, legalPath, otherLangSlug, shellContent, siteContent } from "@/lib/content.site";
import { siteUrl } from "@/lib/site";

const HOME_LABEL = { he: "דף הבית", fr: "Accueil" };

export default function LegalLayout({ lang = "he", homeHref = "/", path, title, updated, children }) {
  const t = siteContent[lang];
  const slug = (path || "").split("/").filter(Boolean).pop();
  const other = lang === "fr" ? "he" : "fr";
  const otherSlug = otherLangSlug(lang, slug);
  const switchHref = {
    [lang]: path || homeHref,
    [other]: otherSlug ? legalPath(other, otherSlug) : homePath[other],
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: HOME_LABEL[lang], item: `${siteUrl}${homeHref}` },
      { "@type": "ListItem", position: 2, name: title, item: `${siteUrl}${path || homeHref}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SiteShell lang={lang} shell={shellContent(lang)} homeHref={homeHref} switchHref={switchHref} fontClass={fontClass} variant="legal">
        <main className="pr-legal-main">
          <header className="pr-legal-hero">
            <div className="pr-wrap pr-legal-hero-in">
              <a className="pr-back" href={homeHref}>
                <ArrowLeft className="pr-back-icon" />
                {t.legalShell.back}
              </a>
              <p className="pr-eyebrow">{t.legalShell.eyebrow}</p>
              <h1 className="pr-legal-title">{title}</h1>
              <p className="pr-legal-updated">{updated || t.legalShell.updated}</p>
            </div>
          </header>

          <div className="pr-wrap">
            <article className="pr-legal-body">{children}</article>

            <nav className="pr-legal-others" aria-label={t.legalShell.others}>
              <h2 className="pr-legal-others-title">{t.legalShell.others}</h2>
              <ul>
                {t.footer.links
                  .filter((link) => link.slug !== slug)
                  .map((link) => (
                    <li key={link.key}>
                      <a href={link.href}>
                        <span>{link.label}</span>
                        <ArrowRight className="pr-legal-others-arrow" />
                      </a>
                    </li>
                  ))}
              </ul>
            </nav>
          </div>
        </main>
      </SiteShell>
    </>
  );
}
