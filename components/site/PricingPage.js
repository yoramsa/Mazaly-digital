"use client";

import { useState } from "react";
import PlanCards from "@/components/site/PlanCards";
import SiteShell from "@/components/site/SiteShell";
import { ArrowRight, WhatsApp } from "@/components/site/SiteIcons";
import { exactWithVat, firstYear, formatPrice, launch, plans } from "@/data/plans";
import { pricing, pricingPath } from "@/lib/content.pricing";
import { homePath, legalPath, shellContent } from "@/lib/content.site";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

function Bill({ lang, vat }) {
  const t = pricing[lang];
  const [planId, setPlanId] = useState("business");
  const [useLaunch, setUseLaunch] = useState(false);
  const plan = plans.find((p) => p.id === planId);
  const name = t.plans[planId].name;
  const launchable = launch.planId === planId && launch.spotsLeft > 0;
  const launched = launchable && useLaunch;
  const setup = launched ? launch.setup : plan.setup;
  const value = (amount) => (vat ? exactWithVat(amount) : amount);
  const price = (amount) => formatPrice(amount, lang);

  const half = price(value(setup / 2));
  const amounts = { order: half, launch: half, monthly: `${price(value(plan.monthly))} ${t.perMonth}` };

  return (
    <section className="pr-bill-section">
      <div className="pr-wrap pr-bill-grid">
        <div className="pr-bill-intro">
          <h2 className="pr-bill-title">{t.bill.title}</h2>
          <p className="pr-bill-lead">{t.bill.lead}</p>
          <div className="pr-bill-tabs" role="group" aria-label={t.bill.tabs}>
            {plans.map((p) => (
              <button type="button" className="pr-bill-tab" aria-pressed={p.id === planId} onClick={() => setPlanId(p.id)} key={p.id}>
                {t.plans[p.id].name}
              </button>
            ))}
          </div>
          {launchable && (
            <label className="pr-bill-check">
              <input type="checkbox" checked={useLaunch} onChange={(e) => setUseLaunch(e.target.checked)} />
              <span>{t.launch.apply}</span>
            </label>
          )}
        </div>

        <div className="pr-bill" aria-live="polite">
          <p className="pr-bill-head">
            <span>{t.bill.head}</span>
            <span>{vat ? t.vatOn : t.vatOff}</span>
          </p>
          <p className="pr-bill-line">
            <span>{t.bill.creation(name)}</span>
            <b>{price(value(plan.setup))}</b>
          </p>
          {launched && (
            <p className="pr-bill-line pr-bill-discount">
              <span>{t.launch.discount}</span>
              <b dir="ltr">−{price(value(plan.setup - setup))}</b>
            </p>
          )}
          <ol className="pr-bill-steps">
            {t.bill.steps.map((step) => (
              <li key={step.id}>
                <span className="pr-bill-when">{step.when}</span>
                <span className="pr-bill-what">{step.what}</span>
                <b>{amounts[step.id]}</b>
              </li>
            ))}
          </ol>
          <p className="pr-bill-total">
            <span>{t.bill.year}</span>
            <b>{price(value(firstYear(setup, plan.monthly)))}</b>
          </p>
          {plan.from && <p className="pr-bill-note">{t.bill.fromNote}</p>}
          <a
            className="pr-btn pr-btn-primary pr-bill-btn"
            href={waLink(t.planMessage(name, launched))}
            target="_blank"
            rel="noopener"
            onClick={() => track("plan_click", { lang, plan: planId, source: "bill" })}
          >
            {t.bill.cta(name)}
          </a>
        </div>
      </div>
    </section>
  );
}

export default function PricingPage({ lang, fontClass }) {
  const t = pricing[lang];
  const [vat, setVat] = useState(false);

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
          <a className="pr-wa-btn pr-ask-btn" href={waLink(t.ctaMessage)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { lang, source: "pricing" })}>
            <WhatsApp /> {t.ctaButton}
          </a>
        </section>
      </main>
    </SiteShell>
  );
}
