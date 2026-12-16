"use client";

import "@/app/teaser.css";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "@/components/site/SiteIcons";
import { smooth, WAVE } from "@/components/site/useLightThread";
import { formatPrice, startingMonthly, startingPrice } from "@/data/plans";
import { pricingPath } from "@/lib/content.pricing";
import { teaser } from "@/lib/content.teaser";
import { track } from "@/lib/analytics";

const GLOW = [[40, 0.035], [31, 0.045], [23, 0.06], [16, 0.09], [10.5, 0.18], [6.5, 1]];
const CRYSTALS = [["start", 639, 588], ["business", 753, 578], ["signature", 590, 655]];

function useTeaserThread(ref) {
  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const rtl = document.documentElement.dir === "rtl";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    const wave = stage.querySelector("[data-wave]");
    const edge = wave.querySelector("path");
    const svg = stage.querySelector("[data-thread]");
    const strands = [...svg.querySelectorAll("path")];
    const tone = svg.querySelector("linearGradient");
    const orbit = stage.querySelector("[data-orbit]");

    const layout = () => {
      const box = stage.getBoundingClientRect();
      const { width: w, height: h } = box;
      const lift = wave.getBoundingClientRect().height;
      const ring = orbit.getBoundingClientRect();
      const mirror = (x) => (rtl ? w - x : x);
      const crest = WAVE.map(([x, y]) => [mirror(x * w), 14 + y * (lift - 28)]);
      const ordered = [...crest].sort((a, b) => a[0] - b[0]);
      wave.setAttribute("viewBox", `0 0 ${w} ${lift}`);
      edge.setAttribute("d", `${smooth(ordered)}L${w * 1.2} -4L${-w * 0.2} -4Z`);

      const left = rtl ? w - (ring.right - box.left) : ring.left - box.left;
      const rw = ring.width;
      const top = ring.top - box.top;
      const rh = ring.height;
      const foot = h - (w >= 900 ? 74 : 46);
      const at = (fx, fy) => [left + rw * fx, top + rh * fy];
      const sweep =
        w >= 900
          ? [[-w * 0.07, foot - 130], [w * 0.05, foot - 34], [w * 0.22, foot], [left - rw * 0.12, foot - 14], at(0.3, 0.97), at(0.72, 0.9), at(1, 0.68), at(1.04, 0.5), at(0.9, 0.4), at(0.72, 0.36)]
          : [[-w * 0.08, top + rh * 0.36], at(0, 0.78), at(0.3, 0.98), at(0.62, 0.96), at(0.92, 0.78), [w * 1.06, top + rh * 0.6], [w * 1.1, top + rh * 1.3], [w * 1.05, foot - 70], [w * 0.8, foot - 12], [w * 0.4, foot], [-w * 0.08, foot - 26]];
      const d = smooth([...[...crest].reverse(), ...sweep.map(([x, y]) => [mirror(x), y])]);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      tone.setAttribute("x1", mirror(0));
      tone.setAttribute("x2", mirror(w));
      strands.forEach((path) => path.setAttribute("d", d));
    };

    const observer = new ResizeObserver(layout);
    observer.observe(stage);
    layout();
    if (still) {
      stage.classList.add("is-live", "is-still");
      return () => observer.disconnect();
    }
    stage.classList.add("is-armed");
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        stage.classList.add("is-live");
        watch.disconnect();
      },
      { rootMargin: "0px 0px -32% 0px" }
    );
    watch.observe(stage);
    return () => {
      observer.disconnect();
      watch.disconnect();
    };
  }, [ref]);
}

export default function OfferTeaser({ lang }) {
  const t = teaser[lang];
  const ref = useRef(null);
  useTeaserThread(ref);

  return (
    <section className="ot" id="tarifs" ref={ref} aria-labelledby="ot-title" data-wa-hide>
      <svg className="ot-wave" data-wave viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 108C90 84 200 98 320 102S560 70 700 32 1000 18 1180 30 1360 34 1440 14V0H0Z" />
      </svg>
      <svg className="ot-foot" viewBox="0 0 1440 58" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 20C180 46 420 54 700 44S1180 6 1440 26V58H0Z" />
      </svg>
      <svg className="ot-thread" data-thread aria-hidden="true">
        <defs>
          <linearGradient id="ot-tone" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0" stopColor="#8a6bff" />
            <stop offset="0.36" stopColor="#e05cff" />
            <stop offset="0.68" stopColor="#ff77b7" />
            <stop offset="1" stopColor="#ffb877" />
          </linearGradient>
        </defs>
        {GLOW.map(([size, opacity]) => (
          <path pathLength="1" stroke="url(#ot-tone)" strokeWidth={size} strokeOpacity={opacity} key={size} />
        ))}
        <path pathLength="1" stroke="#fff" strokeWidth="2.4" strokeOpacity="0.92" />
      </svg>
      <div className="pr-wrap ot-in">
        <div className="ot-crystals" data-orbit aria-hidden="true">
          {CRYSTALS.map(([id, width, height]) => (
            <span className={`ot-crystal ot-crystal-${id}`} key={id}>
              <Image src={`/images/tarifs/cristal-${id}.webp`} alt="" width={width} height={height} sizes="(max-width: 899px) 130px, 440px" quality={82} />
            </span>
          ))}
        </div>
        <div className="ot-copy">
          <h2 className="ot-title" id="ot-title">
            {t.title} <span>{t.accent}</span>
          </h2>
          <p className="ot-lead">{t.lead}</p>
          <div className="ot-offer">
            <p className="ot-price">
              <span>{t.intro}</span> <strong>{formatPrice(startingPrice, lang)}</strong> <b>{t.monthly(formatPrice(startingMonthly, lang))}</b>
            </p>
            <a className="ot-btn" href={pricingPath[lang]} onClick={() => track("pricing_click", { lang, source: "home-teaser" })}>
              {t.button} <ArrowRight className="ot-arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
