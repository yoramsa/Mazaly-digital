"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import SiteShell from "@/components/site/SiteShell";
import SiteCreations from "@/components/site/SiteCreations";
import LiveVitrine from "@/components/site/LiveVitrine";
import PlanCards from "@/components/site/PlanCards";
import { CarouselNav, useCarousel } from "@/components/site/Carousel";
import { ArrowRight, ArrowUpRight, Play, WhatsApp, Monitor, Layers, Gamepad, Video, Bulb, Bars } from "@/components/site/SiteIcons";
import { homePath, siteContent, shellContent } from "@/lib/content.site";
import { pricing, pricingPath } from "@/lib/content.pricing";
import { vitrineLive } from "@/lib/content.vitrine";
import { signMessage, usePersona } from "@/lib/persona";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

const UNIVERSE_ICONS = { digital: Monitor, creation: Layers, experiences: Gamepad, video: Video };
const STEP_ICONS = { imagine: Bulb, cree: Layers, grandir: Bars };
const delay = (i) => ({ "--d": `${i * 0.09}s` });

// Étoiles (positions en % du cadre du M) : elles scintillent par-dessus l'image sans la déformer.
const HERO_STARS = [
  { x: 40.5, y: 7.5, size: 5.6, tone: "gold" },
  { x: 46.8, y: 13.2, size: 3.8, tone: "lilac" },
  { x: 6.2, y: 35.5, size: 5.6, tone: "gold" },
  { x: 94.2, y: 15.5, size: 4.4, tone: "lilac" },
  { x: 95.4, y: 72.5, size: 5.2, tone: "gold" },
  { x: 58.5, y: 93.5, size: 3.6, tone: "lilac" },
];
const TWINKLE_COLORS = { gold: "#ffd9a0", lilac: "#eadcff", white: "#ffffff" };

function Twinkle({ star, index }) {
  return (
    <span
      className="pr-twinkle"
      style={{ left: `${star.x}%`, top: `${star.y}%`, width: `${star.size}%`, "--td": `${1.25 + index * 0.55}s`, "--tp": `${3.4 + (index % 3) * 0.8}s` }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c.8 8 4 11.2 12 12-8 .8-11.2 4-12 12-.8-8-4-11.2-12-12 8-.8 11.2-4 12-12Z" fill={TWINKLE_COLORS[star.tone]} />
      </svg>
    </span>
  );
}

// Anneau en orbite : l'image de l'anneau est « dépliée » en cercle, tourne sur elle-même, puis est
// reprojetée sur son ellipse d'origine (centre, inclinaison et aplatissement mesurés sur l'image).
// Deux copies : la moitié arrière passe derrière le M, la moitié avant devant lui.
function OrbitRing({ side }) {
  return (
    <span className={`pr-orbit pr-orbit-${side}`} aria-hidden="true">
      <span className="pr-orbit-proj">
        <span className="pr-orbit-spin">
          <span className="pr-orbit-unproj">
            <Image src="/images/refonte/hero-ring.webp" alt="" width={1280} height={822} priority sizes="(max-width: 899px) 80vw, 640px" />
          </span>
        </span>
      </span>
    </span>
  );
}

export default function SiteHome({ lang, fontClass }) {
  const t = siteContent[lang];
  const shell = shellContent(lang);
  const { name } = usePersona();
  const [openSignal, setOpenSignal] = useState(0);
  const formOpen = openSignal > 0;
  const formRef = useRef(null);
  const univers = useCarousel(t.dir);

  // Un compteur plutôt qu'un booléen : cliquer de nouveau sur « Parlons de votre projet »
  // (depuis le hero ou le bloc contact) doit toujours reconduire au formulaire, même s'il
  // est déjà ouvert — le formulaire ne se referme jamais une fois affiché.
  function openForm() {
    setOpenSignal((s) => s + 1);
  }

  useEffect(() => {
    if (openSignal > 0) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openSignal]);

  return (
    <SiteShell lang={lang} shell={shell} homeHref={homePath[lang]} switchHref={homePath} fontClass={fontClass} variant="home">
      <main>
        <section className="pr-hero" id="accueil">
          <div className="sparkles" id="sparkles" aria-hidden="true"></div>
          <div className="pr-wrap pr-hero-grid">
            <div className="pr-hero-visual" id="stage" aria-hidden="true">
              <div className="pr-hero-float">
                <div className="pr-hero-tilt" id="tilt">
                  <OrbitRing side="back" />
                  <Image className="pr-hero-m" src="/images/refonte/hero-m-solo.webp" alt="" width={1280} height={822} priority sizes="(max-width: 899px) 80vw, 640px" />
                  <OrbitRing side="front" />
                  {HERO_STARS.map((star, i) => (
                    <Twinkle star={star} index={i} key={i} />
                  ))}
                </div>
              </div>
            </div>
            <div className="pr-hero-copy">
              <p className="pr-eyebrow pr-in pr-in-1">{t.hero.eyebrow}</p>
              <h1 className="pr-hero-title pr-in pr-in-2">
                {t.hero.titleStart} <span className="pr-accent">{t.hero.titleAccent}</span>
              </h1>
              <p className="pr-hero-lead pr-in pr-in-3">{t.hero.lead}</p>
              <div className="pr-hero-actions">
                <button type="button" className="pr-btn pr-btn-primary pr-in pr-in-4" onClick={openForm}>
                  {t.hero.ctaPrimary} <ArrowUpRight className="pr-btn-icon" />
                </button>
                <a className="pr-play pr-in pr-in-5" href="#creations">
                  <span className="pr-play-circle"><Play /></span>
                  {t.hero.ctaSecondary}
                </a>
              </div>
            </div>
          </div>
        </section>

        <LiveVitrine lang={lang} />

        <div className="pr-ticker" aria-hidden="true">
          <div className="pr-ticker-track">
            {[...t.ticker, ...t.ticker].map((word, i) => (
              <span className="pr-ticker-item" key={i}>
                {word} <i>✦</i>
              </span>
            ))}
          </div>
        </div>

        <section className="pr-universes" id="univers">
          <div className="pr-wrap">
            <div className="pr-head rv">
              <h2 className="pr-h2">{t.universes.title}</h2>
              <a className="pr-aside pr-only-desktop" href="#contact">
                <span>{t.universes.aside}</span>
                <ArrowRight className="pr-aside-arrow" />
              </a>
            </div>
          </div>
          <div className="pr-wrap pr-wrap-bleed">
            <ul className="pr-cards" ref={univers.trackRef} aria-label={t.universes.title}>
              {t.universes.items.map((item, i) => {
                const Icon = UNIVERSE_ICONS[item.id];
                return (
                  <li className="pr-slide" key={item.id}>
                    <article className={`pr-card pr-card-${item.id} rv`} style={delay(i)}>
                      <div className="pr-card-art">
                        <Image src={item.image} alt="" width={item.w} height={item.h} sizes="(max-width: 899px) 80vw, 340px" />
                      </div>
                      <div className="pr-card-body">
                        <Icon className="pr-card-icon" />
                        <h3 className="pr-card-title">{item.title}</h3>
                        <p className="pr-card-text">{item.text}</p>
                      </div>
                      <a className="pr-card-go" href={item.message ? waLink(item.message) : "#contact"} aria-label={`${t.universes.cta} — ${item.title}`}>
                        <ArrowRight />
                      </a>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pr-wrap">
            <CarouselNav pages={univers.pages} page={univers.page} goTo={univers.goTo} a11y={t.a11y} arrows={false} tone="light" />
          </div>
        </section>

        <SiteCreations content={t.creations} a11y={t.a11y} dir={t.dir} />

        <section className="pr-approach" id="approche">
          <div className="pr-wrap pr-approach-grid">
            <h2 className="pr-statement rv">
              {t.approach.statement.map((line) => (
                <span key={line}>{line}</span>
              ))}
              <span>
                {t.approach.statementLast} <span className="pr-accent">{t.approach.statementAccent}</span>
              </span>
            </h2>
            <ol className="pr-steps">
              {t.approach.steps.map((step, i) => {
                const Icon = STEP_ICONS[step.id];
                return (
                  <li className="pr-step rv" key={step.id} style={delay(i + 1)}>
                    <span className="pr-step-icon-wrap"><Icon className="pr-step-icon" /></span>
                    <div className="pr-step-body">
                      <h3 className="pr-step-title">{step.title}</h3>
                      <p className="pr-step-text">{step.text}</p>
                    </div>
                    {i < t.approach.steps.length - 1 && <ArrowRight className="pr-step-arrow" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="pr-offers" id="tarifs">
          <div className="pr-wrap">
            <div className="pr-head rv">
              <h2 className="pr-h2">{pricing[lang].homeTitle}</h2>
              <a className="pr-offers-link" href={pricingPath[lang]}>
                {pricing[lang].homeAside} <ArrowRight className="pr-btn-icon" />
              </a>
            </div>
            <PlanCards lang={lang} source="home" />
            <p className="pr-vat-note">{pricing[lang].vatNoteOff}</p>
          </div>
        </section>

        <section className="pr-contact" id="contact">
          <div className="pr-wrap">
            <div className="pr-banner-card rv" data-wa-hide>
              <Image className="pr-banner-art pr-only-desktop" src="/images/refonte/contact-ribbon.webp" alt="" width={800} height={365} />
              <Image className="pr-banner-art pr-banner-rocket pr-only-mobile" src="/images/refonte/contact-rocket.webp" alt="" width={560} height={560} />
              <div className="pr-banner-copy">
                <h2 className="pr-banner-title">
                  <span>{t.contact.titleLine1}</span> <span dir="auto">{name ? vitrineLive[lang].contactFor(name) : t.contact.titleLine2}</span>
                </h2>
                <p className="pr-banner-lead">{t.contact.lead}</p>
              </div>
              <div className="pr-banner-actions-col">
                <div className="pr-banner-actions">
                  <button type="button" className="pr-btn pr-btn-primary pr-banner-btn" onClick={openForm}>
                    {t.contact.ctaLabel} <ArrowUpRight className="pr-btn-icon" />
                  </button>
                  <a
                    className="pr-wa-btn"
                    href={waLink(signMessage(t.contact.message, name, lang))}
                    target="_blank"
                    rel="noopener"
                    onClick={() => track("whatsapp_click", { lang, source: "contact" })}
                  >
                    <WhatsApp />
                    {t.contact.whatsappLabel}
                  </a>
                </div>
                <p className="pr-banner-note">{t.contact.reassurance}</p>
              </div>
            </div>

            <div className="pr-light-zone pr-form-wrap" id="pr-devis" ref={formRef} hidden={!formOpen} data-wa-hide>
              {formOpen && <ContactForm content={t.contact} lang={lang} page={homePath[lang]} />}
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
