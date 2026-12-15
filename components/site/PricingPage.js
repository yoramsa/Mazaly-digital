"use client";

import { useState } from "react";
import Bill from "@/components/site/Bill";
import PlanCards from "@/components/site/PlanCards";
import SiteShell from "@/components/site/SiteShell";
import { ArrowRight, WhatsApp } from "@/components/site/SiteIcons";
import { pricing, pricingPath } from "@/lib/content.pricing";
import { homePath, legalPath, shellContent } from "@/lib/content.site";
import { signMessage, usePersona } from "@/lib/persona";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

export default function PricingPage({ lang, fontClass }) {
  const t = pricing[lang];
  const [vat, setVat] = useState(false);
  const { name } = usePersona();

  return (
    <SiteShell lang={lang} shell={shellContent(lang)} homeHref={homePath[lang]} switchHref={pricingPath} fontClass={fontClass} variant="pricing">
      <main>
        <section className="pr-pricing-hero">
          <div className="pr-wrap">
            <p className="pr-eyebrow">{t.eyebrow}</p>
            <h1 className="pr-pricing-title">
              {t.title} <span className="pr-accent">{t.titleAccent}</span>
            </h1>
            <p className="pr-pricing-lead">{t.lead}</p>
            <div className="pr-vat" role="group" aria-label={t.vatLegend}>
              <button type="button" className="pr-vat-btn" aria-pressed={!vat} onClick={() => setVat(false)}>{t.vatOff}</button>
              <button type="button" className="pr-vat-btn" aria-pressed={vat} onClick={() => setVat(true)}>{t.vatOn}</button>
            </div>
          </div>
        </section>

        <div className="pr-wrap pr-pricing-cards">
          <PlanCards lang={lang} vat={vat} source="pricing" />
          <p className="pr-vat-note">{vat ? t.vatNoteOn : t.vatNoteOff}</p>
        </div>

        <Bill lang={lang} vat={vat} />

        <section className="pr-scope">
          <div className="pr-wrap pr-scope-grid">
            <div>
              <h2 className="pr-scope-title">{t.included.title}</h2>
              <ul className="pr-scope-list pr-scope-in">
                {t.included.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h2 className="pr-scope-title">{t.extra.title}</h2>
              <ul className="pr-scope-list pr-scope-out">
                {t.extra.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="pr-faq">
          <div className="pr-wrap pr-faq-in">
            <h2 className="pr-h2">{t.faqTitle}</h2>
            <div className="pr-faq-list">
              {t.faq.map((item) => (
                <details className="pr-faq-item" key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
              <a className="pr-offers-link" href={legalPath(lang, lang === "fr" ? "abonnement" : "manuy")}>
                {t.conditions} <ArrowRight className="pr-btn-icon" />
              </a>
            </div>
          </div>
        </section>

        <section className="pr-wrap pr-ask" data-wa-hide>
          <div>
            <h2 className="pr-ask-title">{t.ctaTitle}</h2>
            <p className="pr-ask-text">{t.ctaText}</p>
          </div>
          <a className="pr-wa-btn pr-ask-btn" href={waLink(signMessage(t.ctaMessage, name, lang))} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { lang, source: "pricing" })}>
            <WhatsApp /> {t.ctaButton}
          </a>
        </section>
      </main>
    </SiteShell>
  );
}
