"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import "@/app/pricing.css";
import BuilderStage from "@/components/site/BuilderStage";
import SiteShell from "@/components/site/SiteShell";
import { ArrowRight, ArrowUpRight, WhatsApp } from "@/components/site/SiteIcons";
import { exactWithVat, firstYear, formatPrice, hourlyRate, plans } from "@/data/plans";
import { englishShell, pricing, pricingLanguages, pricingPath } from "@/lib/content.pricing";
import { homePath, shellContent } from "@/lib/content.site";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

const PHOTO_THUMBS = ["/images/vitrines/img04.webp", "/images/vitrines/img06.webp"];
const HAPPY_JUMPS_URL = "https://happy-jumps.co.il";

function compareTable(t) {
  const r = t.builder.compareRows;
  return [
    [r.pages, "1", "6", r.quote],
    [r.admin, r.no, r.yes, r.yes],
    [r.stats, r.no, r.yes, r.yes],
    [r.shop, r.no, r.no, r.yes],
    [r.rounds, "1", "2", r.quote],
  ];
}

export default function PricingPage({ lang, fontClass }) {
  const t = pricing[lang];
  const b = t.builder;
  const [vat, setVat] = useState(false);
  const [planId, setPlanId] = useState("business");
  const [focus, setFocus] = useState(null);
  const [title, setTitle] = useState(b.site.title);
  const [photo, setPhoto] = useState(0);
  const [project, setProject] = useState("");
  const [barOn, setBarOn] = useState(false);
  const pickerRef = useRef(null);
  const quietRef = useRef(null);

  const shell = { ...(lang === "en" ? englishShell : shellContent(lang)), languages: pricingLanguages };
  const plan = plans.find((p) => p.id === planId);
  const text = t.plans[planId];
  const amount = (value) => (vat ? exactWithVat(value) : value);
  const price = (value) => formatPrice(amount(value), lang);
  const prefix = plan.from ? t.from : "";
  const vatLong = vat ? t.vatLongOn : t.vatLongOff;
  const year = firstYear(plan.setup, plan.monthly);
  const yearGross = exactWithVat(year);
  const yearTax = Math.round((yearGross - year) * 100) / 100;
  const focused = text.features.find((f) => f.part && f.part === focus);
  const amounts = {
    order: `${prefix}${price(plan.setup / 2)}`,
    launch: `${prefix}${price(plan.setup / 2)}`,
    monthly: `${prefix}${price(plan.monthly)} ${t.perMonth}`,
  };

  const projectName = project.trim();
  const colon = lang === "fr" ? "\u00a0:" : ":";
  const message = [
    t.recap.message(text.name),
    projectName && `${t.recap.project}${colon} ${projectName}`,
    `${t.setup}${colon} ${prefix}${price(plan.setup)} (${vatLong})`,
    `${t.monthly}${colon} ${amounts.monthly} (${vatLong})`,
  ].filter(Boolean).join("\n");

  useEffect(() => {
    const picker = pickerRef.current;
    const quiet = quietRef.current;
    if (!picker || !quiet || !("IntersectionObserver" in window)) return;
    const seen = { picker: true, quiet: false, below: false };
    const update = () => setBarOn(!seen.picker && !seen.quiet && !seen.below);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.target === picker) seen.picker = e.isIntersecting || e.boundingClientRect.top > 0;
        else {
          seen.quiet = e.isIntersecting;
          seen.below = !e.isIntersecting && e.boundingClientRect.top < 0;
        }
      });
      update();
    });
    io.observe(picker);
    io.observe(quiet);
    return () => io.disconnect();
  }, []);

  function choose(id) {
    setPlanId(id);
    setFocus(null);
    track("plan_view", { lang, plan: id });
  }

  function send(source) {
    track("plan_click", { lang, plan: planId, source });
  }

  return (
    <SiteShell lang={lang} shell={shell} homeHref={homePath[lang] || "/"} switchHref={pricingPath} fontClass={fontClass} variant="pricing">
      <main>
        <section className="mb" id="builder">
          <div className="pr-wrap mb-grid">
            <header className="mb-head">
              <h1 className="mb-title">
                {t.title} <span>{t.titleAccent}</span>
              </h1>
              <p className="mb-brand" lang="en">Mazaly Builder</p>
            </header>

            <div className="mb-picker" ref={pickerRef}>
              <div className="mb-vat" role="group" aria-label={t.vatLegend}>
                <button type="button" aria-pressed={!vat} onClick={() => setVat(false)}>{t.vatOff}</button>
                <button type="button" aria-pressed={vat} onClick={() => setVat(true)}>{t.vatOn}</button>
              </div>
              <div className="mb-plans" role="group" aria-label={b.planLabel}>
                {plans.map((p) => (
                  <button type="button" className="mb-plan" aria-pressed={p.id === planId} onClick={() => choose(p.id)} key={p.id}>
                    <strong lang="en">{t.plans[p.id].name}</strong>
                    <span>{p.from && t.from}<bdi>{price(p.setup)}</bdi></span>
                  </button>
                ))}
              </div>
              <div className="mb-price" aria-live="polite">
                <p className="mb-price-main">
                  <span>{t.setup}</span>
                  <b>{prefix && <small>{prefix}</small>}{price(plan.setup)}</b>
                </p>
                <p className="mb-price-main mb-price-month">
                  <span>{t.monthly}</span>
                  <b>{prefix && <small>{prefix}</small>}{price(plan.monthly)} <small>{t.perMonth}</small></b>
                </p>
                <p className="mb-price-note">{vatLong.charAt(0).toUpperCase() + vatLong.slice(1)}. {t.commitment}</p>
              </div>
            </div>

            <BuilderStage t={t} planId={planId} focus={focus} title={title.trim() || b.site.title} photo={photo} caption={focused ? focused.note : text.note} />

            <div className="mb-details">
              <p className="mb-desc">{text.desc}</p>
              <p className="mb-hint">{b.hint}</p>
              <ul className="mb-features">
                {text.features.map((f) => (
                  <li key={f.text}>
                    {f.part ? (
                      <button type="button" className="mb-feature" aria-pressed={focus === f.part} onClick={() => setFocus(focus === f.part ? null : f.part)}>
                        <span>{f.text}</span>
                        <i aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="mb-feature mb-feature-plain">{f.text}</span>
                    )}
                  </li>
                ))}
              </ul>

              {planId === "signature" && (
                <a className="mb-real" href={HAPPY_JUMPS_URL} target="_blank" rel="noopener">
                  {b.realLink} <ArrowUpRight className="pr-btn-icon" />
                </a>
              )}

              {planId !== "start" && (
                <section className="mb-admin" aria-labelledby="mb-admin-title">
                  <div className="mb-admin-head">
                    <h2 id="mb-admin-title">{b.admin.title}</h2>
                    <span>{b.admin.live}</span>
                  </div>
                  <p>{b.admin.lead}</p>
                  <label htmlFor="mb-admin-input">{b.admin.label}</label>
                  <input id="mb-admin-input" value={title} maxLength={42} dir="auto" autoComplete="off" enterKeyHint="done" onFocus={() => setFocus("admin")} onBlur={() => setFocus(null)} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
                  <div className="mb-admin-photos" role="group" aria-label={b.admin.photos}>
                    {PHOTO_THUMBS.map((src, i) => (
                      <button type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)} key={src}>
                        <Image src={src} alt="" width={1122} height={1402} sizes="64px" />
                        {b.admin.photoNames[i]}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          <div className="pr-wrap">
            <details className="mb-compare">
              <summary>{b.compare}</summary>
              <div className="mb-compare-scroll">
                <table>
                  <thead>
                    <tr>
                      <td />
                      {plans.map((p) => <th scope="col" lang="en" key={p.id}>{t.plans[p.id].name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">{t.setup}</th>
                      {plans.map((p) => <td key={p.id}>{p.from && t.from}{price(p.setup)}</td>)}
                    </tr>
                    <tr>
                      <th scope="row">{t.monthly}</th>
                      {plans.map((p) => <td key={p.id}>{p.from && t.from}{price(p.monthly)}</td>)}
                    </tr>
                    {compareTable(t).map(([label, ...cells]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {cells.map((cell, i) => <td key={plans[i].id}>{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </section>

        <section className="mr" id="recap" ref={quietRef}>
          <div className="pr-wrap mr-grid">
            <div className="mr-intro">
              <h2 className="mr-title">{t.recap.title}</h2>
              <p className="mr-lead">{t.recap.lead}</p>
              <label className="mr-label" htmlFor="mr-name">{t.recap.nameLabel}</label>
              <input className="mr-input" id="mr-name" value={project} maxLength={40} dir="auto" autoComplete="organization" enterKeyHint="done" placeholder={t.recap.namePh} aria-describedby="mr-name-note" onChange={(e) => setProject(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
              <p className="mr-note" id="mr-name-note">{t.recap.nameNote}</p>
            </div>

            <div className="mr-card">
              <div className="mr-card-top">
                <p><bdi>{projectName || t.recap.doc}</bdi></p>
                <h3 lang="en">{text.name}</h3>
                <Image src="/images/refonte/hero-m-solo.webp" alt="" width={1280} height={822} sizes="150px" />
              </div>
              <ol className="mr-steps">
                {t.recap.steps.map((step) => (
                  <li key={step.id}>
                    <div>
                      <strong>{step.when}</strong>
                      <span>{step.what}</span>
                    </div>
                    <b>{amounts[step.id]}</b>
                  </li>
                ))}
              </ol>
              <dl className="mr-total" aria-live="polite">
                <p className="mr-year">{t.recap.year}</p>
                <div><dt>{t.recap.net}</dt><dd>{prefix}{formatPrice(year, lang)}</dd></div>
                <div><dt>{t.recap.tax}</dt><dd>{formatPrice(yearTax, lang)}</dd></div>
                <div className="mr-gross"><dt>{t.recap.gross}</dt><dd>{prefix && <small>{prefix}</small>}{formatPrice(yearGross, lang)}</dd></div>
              </dl>
              {plan.from && <p className="mr-from">{t.recap.fromNote}</p>}
              <a className="pr-btn pr-btn-primary mr-send" href={waLink(message)} target="_blank" rel="noopener" onClick={() => send("recap")}>
                <WhatsApp className="pr-btn-icon" /> {t.recap.cta}
              </a>
            </div>
          </div>
        </section>

        <section className="pr-scope">
          <div className="pr-wrap pr-scope-grid">
            <div>
              <h2 className="pr-scope-title">{t.included.title}</h2>
              <ul className="pr-scope-list pr-scope-in">{t.included.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h2 className="pr-scope-title">{t.extra.title}</h2>
              <ul className="pr-scope-list pr-scope-out">{t.extra.items(price(hourlyRate), vatLong).map((item) => <li key={item}>{item}</li>)}</ul>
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
                <a className="pr-terms" href={link.href} key={link.href}>{link.label} <ArrowRight className="pr-btn-icon" /></a>
              ))}
            </div>
          </div>
        </section>

        <section className="pr-wrap pr-ask" id="contact">
          <div>
            <h2 className="pr-ask-title">{t.ctaTitle}</h2>
            <p className="pr-ask-text">{t.ctaText}</p>
          </div>
          <a className="pr-wa-btn pr-ask-btn" href={waLink(t.ctaMessage)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { lang, source: "pricing" })}>
            <WhatsApp /> {t.ctaButton}
          </a>
        </section>
      </main>

      <div className={`mb-bar${barOn ? " is-on" : ""}`} inert={!barOn}>
        <p>
          <strong><bdi lang="en">{text.name}</bdi> · {prefix}<bdi>{price(plan.setup)}</bdi></strong>
          <span>+ {amounts.monthly}</span>
        </p>
        <a href={waLink(message)} target="_blank" rel="noopener" onClick={() => send("bar")}><WhatsApp /> {b.bar}</a>
      </div>
    </SiteShell>
  );
}
