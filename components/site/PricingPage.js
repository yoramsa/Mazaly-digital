"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import "@/app/pricing.css";
import SiteShell from "@/components/site/SiteShell";
import { screenMatrix, useCinema } from "@/components/site/useCinema";
import { ArrowRight, ArrowUpRight, WhatsApp } from "@/components/site/SiteIcons";
import { exactWithVat, firstYear, formatPrice, hourlyRate, plans } from "@/data/plans";
import { englishShell, pricing, pricingLanguages, pricingPath } from "@/lib/content.pricing";
import { homePath, shellContent } from "@/lib/content.site";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

const PHONE = { width: 560, height: 900 };
const LAPTOP = { width: 1400, height: 1000 };
const SCULPTURE = { width: 820, height: 930 };
const planById = Object.fromEntries(plans.map((p) => [p.id, p]));

function Line({ as: Tag = "span", className = "", children, ...rest }) {
  return (
    <Tag className={`ct-line ${className}`} data-reveal {...rest}>
      <span>{children}</span>
    </Tag>
  );
}

function OfferText({ id, lang, money, vatLong }) {
  const t = pricing[lang];
  const plan = planById[id];
  const text = t.plans[id];
  const prefix = plan.from ? t.from : "";
  return (
    <div className="ct-text">
      <Line as="p" className="ct-tagline">{text.line}</Line>
      <p className="ct-price">
        <span className="pr-sr">{t.setup}</span>
        <strong>{prefix && <small>{prefix}</small>}<bdi dir={t.priceDir}>{money(plan.setup)}</bdi></strong>
        <span>{t.then} {prefix}<bdi dir={t.priceDir}>{money(plan.monthly)}</bdi> {t.perMonth}, {vatLong}</span>
      </p>
      <div className="ct-fade" data-reveal>
        <p className="ct-desc">{text.desc}</p>
        <ul className="ct-features">
          {text.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
        <a
          className="ct-btn"
          href={waLink(t.recap.message(text.name))}
          target="_blank"
          rel="noopener"
          onClick={() => track("plan_click", { lang, plan: id, source: "scene" })}
        >
          <span>{t.choose(text.name)}</span>
          <i aria-hidden="true"><ArrowUpRight /></i>
        </a>
      </div>
    </div>
  );
}

function Sequence({ base, count, size, poster, sizes }) {
  return (
    <div className="ct-seq" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      <Image src={poster} alt="" width={size.width} height={size.height} sizes={sizes} />
      <canvas data-base={base} data-count={count} width={size.width} height={size.height} aria-hidden="true" />
    </div>
  );
}

export default function PricingPage({ lang, fontClass }) {
  const t = pricing[lang];
  const rootRef = useRef(null);
  const [vat, setVat] = useState(false);
  const [planId, setPlanId] = useState("business");
  useCinema(rootRef);

  const shell = { ...(lang === "en" ? englishShell : shellContent(lang)), languages: pricingLanguages };
  const money = (value) => formatPrice(vat ? exactWithVat(value) : value, lang);
  const vatLong = vat ? t.vatLongOn : t.vatLongOff;

  const plan = planById[planId];
  const prefix = plan.from ? t.from : "";
  const year = firstYear(plan.setup, plan.monthly);
  const yearGross = exactWithVat(year);
  const yearTax = Math.round((yearGross - year) * 100) / 100;
  const amounts = {
    order: `${prefix}${money(plan.setup / 2)}`,
    launch: `${prefix}${money(plan.setup / 2)}`,
    monthly: `${prefix}${money(plan.monthly)} ${t.perMonth}`,
  };
  const colon = lang === "fr" ? " :" : ":";
  const message = [
    t.recap.message(t.plans[planId].name),
    `${t.setup}${colon} ${prefix}${money(plan.setup)} (${vatLong})`,
    `${t.monthly}${colon} ${amounts.monthly} (${vatLong})`,
  ].join("\n");

  const vatSwitch = (
    <div className="ct-vat" role="group" aria-label={t.vatLegend}>
      <button type="button" aria-pressed={!vat} onClick={() => setVat(false)}>{t.vatOff}</button>
      <button type="button" aria-pressed={vat} onClick={() => setVat(true)}>{t.vatOn}</button>
    </div>
  );

  return (
    <SiteShell lang={lang} shell={shell} homeHref={homePath[lang] || "/"} switchHref={pricingPath} fontClass={fontClass} variant="pricing">
      <main className="ct" ref={rootRef}>
        <section className="ct-open" id="offers">
          <div className="ct-wrap ct-open-grid">
            <h1 className="ct-title">{t.title}</h1>
            <div>
              {vatSwitch}
              <ul className="ct-index">
                {plans.map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`} aria-label={t.see(t.plans[p.id].name)}>
                      <strong lang="en">{t.plans[p.id].name}</strong>
                      <span>
                        <b>{p.from && t.from}<bdi dir={t.priceDir}>{money(p.setup)}</bdi></b>
                        <small>+ {p.from && t.from}<bdi dir={t.priceDir}>{money(p.monthly)}</bdi> {t.perMonth}</small>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="ct-open-note">{vatLong.charAt(0).toUpperCase() + vatLong.slice(1)}. {t.commitment}</p>
            </div>
          </div>
        </section>

        <section className="ct-scene ct-start" id="start" data-scene data-enter="aperture">
          <div className="ct-inner" data-inner>
            <div className="ct-wrap ct-grid">
              <h2 className="ct-word" lang="en" data-move="0,16,0,0">Start</h2>
              <div className="ct-stage ct-stage-phone" data-stage>
                <div className="ct-shadow" data-move="0,0,-0.2,0" aria-hidden="true"><i /></div>
                <div data-move="0,-5,0.06,0">
                  <div className="ct-float">
                    <Sequence base="/images/tarifs/phone" count={28} size={PHONE} poster="/images/tarifs/phone.webp" sizes="(max-width: 899px) 64vw, 440px" />
                  </div>
                </div>
              </div>
              <OfferText id="start" lang={lang} money={money} vatLong={vatLong} />
            </div>
          </div>
        </section>

        <section className="ct-scene ct-business" id="business" data-scene data-enter="under">
          <div className="ct-inner" data-inner>
            <div className="ct-wrap ct-grid">
              <h2 className="ct-word" lang="en" data-move="-9,0,0,0">Business</h2>
              <div className="ct-stage ct-stage-laptop" data-stage>
                <div className="ct-laptop" aria-hidden="true">
                  <Image src="/images/tarifs/laptop.webp" alt="" width={LAPTOP.width} height={LAPTOP.height} sizes="(max-width: 899px) 116vw, 900px" />
                  <div className="ct-canvas">
                    <div className="ct-plane ct-plane-photo" data-plane="0.5" style={{ transform: screenMatrix(0) }} />
                    <div className="ct-plane ct-plane-title" data-plane="1.15" style={{ transform: screenMatrix(0) }}>
                      <b>LUNE</b>
                      <span dir="auto">{t.screen.title}</span>
                    </div>
                    <div className="ct-plane ct-plane-cta" data-plane="1.75" style={{ transform: screenMatrix(0) }}><span>{t.screen.cta}</span></div>
                    <div className="ct-plane ct-plane-nav" data-plane="1.5" style={{ transform: screenMatrix(0) }}>
                      {t.screen.nav.map((n) => <span key={n}>{n}</span>)}
                    </div>
                  </div>
                </div>
                <div className="ct-second" data-move="3,-12,0.08,3">
                  <div className="ct-float ct-float-late">
                    <Image src="/images/tarifs/phone-dark.webp" alt="" width={PHONE.width} height={PHONE.height} sizes="(max-width: 899px) 30vw, 230px" />
                  </div>
                </div>
              </div>
              <OfferText id="business" lang={lang} money={money} vatLong={vatLong} />
            </div>
          </div>
        </section>

        <section className="ct-scene ct-signature" id="signature" data-scene>
          <div className="ct-inner" data-inner>
            <div className="ct-stage ct-stage-sculpture" data-stage>
              <div data-move="0,-5,0.1,0">
                <Sequence base="/images/tarifs/signature" count={22} size={SCULPTURE} poster="/images/tarifs/signature.webp" sizes="(max-width: 899px) 108vw, 860px" />
              </div>
              <div className="ct-dim" data-dim aria-hidden="true" />
            </div>
            <div className="ct-wrap ct-grid">
              <h2 className="ct-word" lang="en" data-move="0,7,0,0">Signature</h2>
              <OfferText id="signature" lang={lang} money={money} vatLong={vatLong} />
            </div>
          </div>
        </section>

        <section className="ct-recap" id="recap">
          <div className="ct-wrap ct-recap-grid">
            <div>
              <Line as="h2" className="ct-recap-title">{t.recap.title}</Line>
              <p className="ct-recap-lead">{t.recap.lead}</p>
              {vatSwitch}
            </div>
            <div>
              <div className="ct-tabs" role="group" aria-label={t.recap.tabs}>
                {plans.map((p) => (
                  <button type="button" lang="en" aria-pressed={p.id === planId} onClick={() => setPlanId(p.id)} key={p.id}>{t.plans[p.id].name}</button>
                ))}
              </div>
              <ol className="ct-steps">
                {t.recap.steps.map((step) => (
                  <li key={step.id}>
                    <p><strong>{step.when}</strong><span>{step.what}</span></p>
                    <b>{amounts[step.id]}</b>
                  </li>
                ))}
              </ol>
              <div className="ct-total" aria-live="polite">
                <h3>{t.recap.year}</h3>
                <dl>
                  <div><dt>{t.recap.net}</dt><dd>{prefix}{formatPrice(year, lang)}</dd></div>
                  <div><dt>{t.recap.tax}</dt><dd>{formatPrice(yearTax, lang)}</dd></div>
                  <div className="ct-gross"><dt>{t.recap.gross}</dt><dd>{prefix && <small>{prefix}</small>}{formatPrice(yearGross, lang)}</dd></div>
                </dl>
                {plan.from && <p>{t.recap.fromNote}</p>}
              </div>
              <a className="ct-btn ct-btn-ink" href={waLink(message)} target="_blank" rel="noopener" onClick={() => track("plan_click", { lang, plan: planId, source: "recap" })}>
                <span>{t.recap.cta}</span>
                <i aria-hidden="true"><WhatsApp /></i>
              </a>
            </div>
          </div>
        </section>

        <section className="pr-scope">
          <div className="ct-wrap pr-scope-grid">
            <div>
              <h2 className="pr-scope-title">{t.included.title}</h2>
              <ul className="pr-scope-list pr-scope-in">{t.included.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h2 className="pr-scope-title">{t.extra.title}</h2>
              <ul className="pr-scope-list pr-scope-out">{t.extra.items(money(hourlyRate), vatLong).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </section>

        <section className="pr-faq" id="faq">
          <div className="ct-wrap pr-faq-in">
            <h2 className="pr-scope-title ct-faq-title">{t.faqTitle}</h2>
            <div className="pr-faq-list">
              {t.faq.map((item) => (
                <details className="pr-faq-item" key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
              {t.conditions.map((link) => (
                <a className="pr-terms" href={link.href} key={link.href}>{link.label} <ArrowRight className="pr-btn-icon" /></a>
              ))}
            </div>
          </div>
        </section>

        <section className="ct-close" id="question">
          <div className="ct-wrap">
            <Line as="h2" className="ct-close-title">{t.ctaTitle}</Line>
            <p>{t.ctaText}</p>
            <a className="ct-btn" href={waLink(t.ctaMessage)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { lang, source: "pricing" })}>
              <span>{t.ctaButton}</span>
              <i aria-hidden="true"><WhatsApp /></i>
            </a>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
