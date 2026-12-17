"use client";

import { useState } from "react";
import Image from "next/image";
import CallbackDialog from "@/components/site/CallbackDialog";
import { exactWithVat, formatPrice, plans } from "@/data/plans";
import { pricing } from "@/lib/content.pricing";
import { track } from "@/lib/analytics";

export const CRYSTALS = { start: [639, 588], business: [753, 578], signature: [590, 655] };
export const TONES = {
  start: { fill: ["#1c1262", "#3d1293"], line: ["#6f7bff", "#b45cff", "#ff5fd2"] },
  business: { fill: ["#2c0f5e", "#9a1795"], line: ["#ff5fc0", "#f07bff", "#ff4fb0"] },
  signature: { fill: ["#34155e", "#6a3358"], line: ["#ffb36b", "#ffd7a1", "#ff8a5c"] },
};

function Outline({ id }) {
  const { fill, line } = TONES[id];
  return (
    <svg className="tf-shape" data-shape aria-hidden="true">
      <defs>
        <linearGradient id={`tf-fill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" stopColor={fill[0]} />
          <stop offset="1" stopColor={fill[1]} />
        </linearGradient>
        <linearGradient id={`tf-line-${id}`} x1="0" y1="0" x2="1" y2="1">
          {line.map((color, i) => <stop offset={i / 2} stopColor={color} key={color} />)}
        </linearGradient>
      </defs>
      <path fill={`url(#tf-fill-${id})`} fillOpacity="0.88" stroke={line[1]} strokeOpacity="0.32" strokeWidth="1.5" />
      {[[36, 0.035], [28, 0.045], [20, 0.06], [14, 0.09], [9.5, 0.18]].map(([size, opacity]) => (
        <path data-lit fill="none" stroke={`url(#tf-line-${id})`} strokeWidth={size} strokeOpacity={opacity} key={size} />
      ))}
      <path data-lit fill="none" stroke={`url(#tf-line-${id})`} strokeWidth="5.5" />
      <path data-lit fill="none" stroke="#fff" strokeWidth="1.8" strokeOpacity="0.85" />
    </svg>
  );
}

export default function PlanCards({ lang, vat = false, source }) {
  const t = pricing[lang];
  const [picked, setPicked] = useState(null);
  const price = (amount) => formatPrice(vat ? exactWithVat(amount) : amount, lang);

  function pick(event, plan) {
    const box = event.currentTarget.getBoundingClientRect();
    setPicked({ id: plan.id, origin: { x: box.left + box.width / 2, y: box.top + box.height / 2 } });
    track("plan_click", { lang, plan: plan.id, source });
  }

  return (
    <>
    <ul className="tf-cards">
      {plans.map((plan) => {
        const text = t.plans[plan.id];
        const [width, height] = CRYSTALS[plan.id];
        return (
          <li className={`tf-card tf-card-${plan.id}`} data-card key={plan.id}>
            <Outline id={plan.id} />
            <span className="tf-crystal" data-crystal aria-hidden="true">
              <Image src={`/images/tarifs/cristal-${plan.id}.webp`} alt="" width={width} height={height} sizes="(max-width: 899px) 240px, 440px" quality={82} loading="eager" fetchPriority="low" />
            </span>
            <h2 className="tf-name" lang="en">{text.name}</h2>
            <p className="tf-desc">{text.desc}</p>
            <p className="tf-price">
              <strong>{plan.from && <small>{t.from}{t.fromGap}</small>}{price(plan.setup)}</strong>
              {plan.monthly ? (
                <span>{t.setupShort} + {price(plan.monthly)} {t.perMonth}</span>
              ) : (
                <>
                  <span>{t.setupShort}</span>
                  <em className="tf-nofee">{t.noFee}</em>
                </>
              )}
            </p>
            <ul className="tf-features">
              {text.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <button className="tf-choose" type="button" aria-haspopup="dialog" onClick={(event) => pick(event, plan)}>
              {t.choose} {text.name}
            </button>
          </li>
        );
      })}
    </ul>
    {picked && (
      <CallbackDialog
        key={picked.id}
        lang={lang}
        planId={picked.id}
        planName={t.plans[picked.id].name}
        vat={vat}
        crystal={CRYSTALS[picked.id]}
        tone={TONES[picked.id]}
        origin={picked.origin}
        source={source}
        onClose={() => setPicked(null)}
      />
    )}
    </>
  );
}
