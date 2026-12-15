"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { WhatsApp } from "@/components/site/SiteIcons";

const PHOTOS = ["/images/vitrines/img04.webp", "/images/vitrines/img06.webp"];
const DESIGN_WIDTH = 1000;

function CafePage({ site, title, photo, compact }) {
  return (
    <div className={`mb-page${compact ? " mb-page-compact" : ""}`}>
      {PHOTOS.map((src, i) => (
        <Image className={`mb-page-photo${i === photo ? " is-on" : ""}`} src={src} alt="" width={1122} height={1402} sizes={compact ? "130px" : "(max-width: 1023px) 60vw, 420px"} key={src} />
      ))}
      <div className="mb-page-bar">
        <b>{site.name}</b>
        {!compact && <span>{site.menu.map((m) => <i key={m}>{m}</i>)}</span>}
      </div>
      <p className="mb-page-title" dir="auto">{title}</p>
      <span className="mb-page-cta">{site.cta}</span>
      {compact && <span className="mb-page-wa"><WhatsApp /></span>}
    </div>
  );
}

function Phone({ className, children }) {
  return (
    <div className={`mb-phone ${className}`}>
      <div className="mb-phone-screen">{children}</div>
    </div>
  );
}

export default function BuilderStage({ t, planId, focus, title, photo, caption }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(([entry]) => el.style.setProperty("--s", (entry.contentRect.width / DESIGN_WIDTH).toFixed(4)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { site, sheets } = t.builder;
  return (
    <div className="mb-stage-wrap">
      <div className="mb-stage" ref={ref} role="img" aria-label={`${t.builder.stageLabel} ${t.plans[planId].name}. ${t.plans[planId].note}`}>
        <div className="mb-canvas" data-plan={planId} data-focus={focus || undefined}>
          <div className="mb-sheets">
            {sheets.map((name, i) => (
              <div className="mb-sheet" style={{ "--i": i }} key={name}>
                <b>{name}</b>
                <Image src={PHOTOS[i % 2]} alt="" width={1122} height={1402} sizes="(max-width: 1023px) 80px, 130px" />
              </div>
            ))}
          </div>

          <div className="mb-laptop">
            <Image src="/images/refonte/univers-digital.webp" alt="" width={1000} height={624} priority sizes="(max-width: 1023px) 135vw, 860px" />
            <div className="mb-screen">
              <CafePage site={site} title={title} photo={photo} />
            </div>
          </div>

          <div className="mb-stats">
            <b dir="ltr">{site.visitCount}</b>
            <span>{site.visits}</span>
            <svg viewBox="0 0 220 60" aria-hidden="true"><path d="M3 52 40 44 76 47 112 30 148 33 184 14 217 6" /></svg>
          </div>

          <div className="mb-seo" dir="auto">
            <small>{t.builder.seoUrl}</small>
            <b>{site.name}</b>
            <span>{t.builder.seoText}</span>
          </div>

          <Phone className="mb-phone-shop">
            <Image src="/images/refonte/happy-jumps-products.webp" alt="" width={560} height={1212} sizes="(max-width: 1023px) 90px, 150px" />
          </Phone>
          <Phone className="mb-phone-main">
            <CafePage site={site} title={title} photo={photo} compact />
            <Image className="mb-phone-dates" src="/images/refonte/happy-jumps-dates.webp" alt="" width={560} height={1212} sizes="(max-width: 1023px) 90px, 150px" />
          </Phone>
        </div>
      </div>
      <p className="mb-caption" aria-live="polite">{caption}</p>
    </div>
  );
}
