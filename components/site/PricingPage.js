"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import "@/app/pricing.css";
import PlanCards, { CRYSTALS, TONES } from "@/components/site/PlanCards";
import CallbackDialog from "@/components/site/CallbackDialog";
import { useLightThread } from "@/components/site/useLightThread";
import SiteShell from "@/components/site/SiteShell";
import { ArrowRight, WhatsApp } from "@/components/site/SiteIcons";
import { exactWithVat, firstYear, formatPrice, hourlyRate, plans } from "@/data/plans";
import { englishShell, pricing, pricingLanguages, pricingPath } from "@/lib/content.pricing";
import { homePath, shellContent } from "@/lib/content.site";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

function originOf(event) {
  const box = event.currentTarget.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

function Bill({ lang, vat, onAsk }) {
  const t = pricing[lang];
  const [planId, setPlanId] = useState("business");
  const plan = plans.find((p) => p.id === planId);
  const name = t.plans[planId].name;
  const value = (amount) => (vat ? exactWithVat(amount) : amount);
  const price = (amount) => formatPrice(amount, lang);

  const half = price(value(plan.setup / 2));
  const amounts = { order: half, launch: half, monthly: `${price(value(plan.monthly))} ${t.perMonth}` };

  return (
    <section className="pr-bill-section" id="invoice">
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
          <ol className="pr-bill-steps">
            {t.bill.steps.filter((step) => step.id !== "monthly" || plan.monthly).map((step) => (
              <li key={step.id}>
                <span className="pr-bill-when">{step.when}</span>
                <span className="pr-bill-what">{step.what}</span>
                <b>{amounts[step.id]}</b>
              </li>
            ))}
          </ol>
          <p className="pr-bill-total">
            <span>{plan.monthly ? t.bill.year : t.bill.totalStart}</span>
            <b>{price(value(firstYear(plan.setup, plan.monthly)))}</b>
          </p>
          <p className="pr-bill-note">{plan.monthly ? t.bill.noteSub : t.bill.noteStart}</p>
          {plan.from && <p className="pr-bill-note">{t.bill.fromNote}</p>}
          <button
            type="button"
            className="pr-btn pr-btn-primary pr-bill-btn"
            aria-haspopup="dialog"
            onClick={(event) => {
              track("plan_click", { lang, plan: planId, source: "bill" });
              onAsk({ planId, source: "bill", origin: originOf(event) });
            }}
          >
            {t.bill.cta(name)}
          </button>
        </div>
      </div>
    </section>
  );
}

const VALUE_ICONS = [
  <g key="r"><path className="tf-solid" d="M20.5 3.5c-5-.6-9 1.4-11.5 5.5L5 10l-2 3 4 .5 3.5 3.5.5 4 3-2 1-4c4.1-2.5 6.1-6.5 5.5-11.5Z" /><path d="M6 17.5 3.5 20.5" /><circle className="tf-cut" cx="15.5" cy="8.5" r="1.7" /></g>,
  <g key="q"><path className="tf-solid" d="M6.5 4h11L22 9.5 12 21 2 9.5 6.5 4Z" /><path className="tf-cut" d="M2 9.5h20M8.5 9.5 12 21l3.5-11.5L12 4 8.5 9.5Z" /></g>,
  <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14v3a2 2 0 0 0 4 0v-3a2 2 0 0 0-4 0ZM20 14v3a2 2 0 0 1-4 0v-3a2 2 0 0 1 4 0ZM18 19c0 1.5-2 2.5-5 2.5" key="s" />,
  <path d="M12 12c-2-3-3.5-4.5-5.5-4.5a4.5 4.5 0 0 0 0 9C8.5 16.5 10 15 12 12Zm0 0c2 3 3.5 4.5 5.5 4.5a4.5 4.5 0 0 0 0-9C15.5 7.5 14 9 12 12Z" key="e" />,
];

function Ring({ side }) {
  return (
    <span className={`tf-ring tf-ring-${side}`}>
      <Image src="/images/refonte/hero-ring.webp" alt="" width={1280} height={822} priority sizes="(max-width: 899px) 46vw, 1080px" quality={82} />
      <span className="tf-shine"><span className="tf-shine-plane"><i /></span></span>
    </span>
  );
}

export default function PricingPage({ lang, fontClass }) {
  const t = pricing[lang];
  const [vat, setVat] = useState(false);
  const shell = { ...(lang === "en" ? englishShell : shellContent(lang)), languages: pricingLanguages };
  const stageRef = useRef(null);
  const [ask, setAsk] = useState(null);
  useLightThread(stageRef);
  const rate = formatPrice(vat ? exactWithVat(hourlyRate) : hourlyRate, lang);

  return (
    <SiteShell lang={lang} shell={shell} homeHref={homePath[lang] || "/"} switchHref={pricingPath} fontClass={fontClass} variant="pricing">
      <main className="tf">
        <section className="tf-hero">
          <svg className="tf-veils" viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M300 600C760 540 830 130 1130 96s250 70 310 30V600Z" fill="#e3bbff" fillOpacity="0.34" />
            <path d="M0 500c220 40 420-40 640-110s420-60 800-230v440H0Z" fill="#f2c8f4" fillOpacity="0.42" />
            <path d="M420 600c380-60 520-330 1020-390v390Z" fill="#fff" fillOpacity="0.36" />
          </svg>
          <div className="pr-wrap tf-hero-in">
            <div className="tf-hero-copy">
              <p className="pr-eyebrow">{t.eyebrow}</p>
              <h1 className="tf-title">
                {t.title} <em className="pr-accent">{t.titleAccent}</em>
                <svg className="tf-rays" viewBox="0 0 34 38" aria-hidden="true">
                  <path d="M14 3l15 21" stroke="#ff8f8a" strokeWidth="3.6" strokeLinecap="round" />
                  <path d="M3 21l24 12" stroke="#f0503c" strokeWidth="3.6" strokeLinecap="round" />
                </svg>
              </h1>
              <p className="tf-lead">{t.lead}</p>
              <div className="tf-vat-row">
                <div className="tf-vat" role="group" aria-label={t.vatLegend}>
                  <button type="button" aria-pressed={!vat} onClick={() => setVat(false)}>{t.vatOff}</button>
                  <button type="button" aria-pressed={vat} onClick={() => setVat(true)}>{t.vatOn}</button>
                </div>
                <p aria-live="polite">{vat ? t.vatNoteOn : t.vatNoteOff}</p>
              </div>
            </div>
            <div className="tf-emblem" aria-hidden="true">
              <div className="tf-emblem-float">
                <Ring side="back" />
                <Image className="tf-emblem-m" src="/images/refonte/hero-m-solo.webp" alt="" width={1280} height={822} priority sizes="(max-width: 899px) 46vw, 1080px" quality={82} />
                <Ring side="front" />
              </div>
            </div>
          </div>
        </section>

        <section className="tf-stage" id="offers" ref={stageRef}>
          <svg className="tf-wave" data-wave viewBox="0 0 1440 152" preserveAspectRatio="none" aria-hidden="true">
            <path data-wave-fill d="M0 147C48 120 96 93 144 93s96 36 144 36 130 0 202-9 115-38 172-57 96-57 144-57 115 4 173 9 144 5 202 9 96 39 144 39 69-38 115-57V152H0Z" />
          </svg>
          <svg className="tf-thread" data-thread aria-hidden="true">
            <defs>
              <linearGradient id="tf-thread-tone" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
                <stop offset="0" stopColor="#8a6bff" />
                <stop offset="0.36" stopColor="#e05cff" />
                <stop offset="0.68" stopColor="#ff77b7" />
                <stop offset="1" stopColor="#ffb877" />
              </linearGradient>
            </defs>
            <path stroke="url(#tf-thread-tone)" strokeWidth="40" strokeOpacity="0.035" />
            <path stroke="url(#tf-thread-tone)" strokeWidth="31" strokeOpacity="0.045" />
            <path stroke="url(#tf-thread-tone)" strokeWidth="23" strokeOpacity="0.06" />
            <path stroke="url(#tf-thread-tone)" strokeWidth="16" strokeOpacity="0.09" />
            <path stroke="url(#tf-thread-tone)" strokeWidth="10.5" strokeOpacity="0.18" />
            <path stroke="url(#tf-thread-tone)" strokeWidth="6.5" />
            <path stroke="#fff" strokeWidth="2.4" strokeOpacity="0.92" />
          </svg>
          <div className="pr-wrap tf-stage-in">
            <PlanCards lang={lang} vat={vat} source="pricing" />
            <div className="tf-foot">
              <p className="tf-scope-note">{t.scopeNote}</p>
              <ul className="tf-values">
                {t.values.map(([title, text], i) => (
                  <li key={title}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">{VALUE_ICONS[i]}</svg>
                    <p><strong>{title}</strong> {text}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="tf-cta"
                data-pulse
                aria-haspopup="dialog"
                onClick={(event) => {
                  track("project_click", { lang, source: "pricing-cta" });
                  setAsk({ planId: null, source: "pricing-cta", origin: originOf(event) });
                }}
              >
                {shell.ctaLabel} <ArrowRight className="tf-cta-arrow" />
              </button>
            </div>
          </div>
        </section>

        <Bill lang={lang} vat={vat} onAsk={setAsk} />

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
                {t.extra.items(rate, vat ? t.vatLongOn : t.vatLongOff).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="pr-faq" id="faq">
          <div className="pr-wrap pr-faq-in">
            <h2 className="pr-h2">{t.faqTitle}</h2>
            <div className="pr-faq-list">
              {t.faq.map((item) => (
                <details className="pr-faq-item" key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
              {t.conditions.map((link) => (
                <a className="pr-offers-link" href={link.href} key={link.href}>
                  {link.label} <ArrowRight className="pr-btn-icon" />
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="pr-wrap pr-ask" id="question">
          <div>
            <h2 className="pr-ask-title">{t.ctaTitle}</h2>
            <p className="pr-ask-text">{t.ctaText}</p>
          </div>
          <a className="pr-wa-btn pr-ask-btn" href={waLink(t.ctaMessage)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { lang, source: "pricing" })}>
            <WhatsApp /> {t.ctaButton}
          </a>
        </section>
      </main>
      {ask && (
        <CallbackDialog
          key={`${ask.source}-${ask.planId}`}
          lang={lang}
          planId={ask.planId}
          planName={ask.planId ? t.plans[ask.planId].name : null}
          vat={vat}
          crystal={CRYSTALS[ask.planId || "business"]}
          tone={TONES[ask.planId || "business"]}
          origin={ask.origin}
          source={ask.source}
          onClose={() => setAsk(null)}
        />
      )}
    </SiteShell>
  );
}
