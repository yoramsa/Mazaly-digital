"use client";

import { useEffect, useRef, useState } from "react";
import { WhatsApp } from "@/components/site/SiteIcons";
import { exactWithVat, firstYear, formatPrice, plans } from "@/data/plans";
import { pricing } from "@/lib/content.pricing";
import { signMessage, usePersona } from "@/lib/persona";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

const TEAR_AT = 84;
const FALL_MS = 750;

export default function Bill({ lang, vat }) {
  const t = pricing[lang];
  const { name: company } = usePersona();
  const [planId, setPlanId] = useState("business");
  const [phase, setPhase] = useState("printed");
  const [run, setRun] = useState(0);
  const paperRef = useRef(null);
  const doneRef = useRef(null);
  const drag = useRef(null);
  const timer = useRef(null);

  const plan = plans.find((p) => p.id === planId);
  const name = t.plans[planId].name;
  const price = (amount) => formatPrice(vat ? exactWithVat(amount) : amount, lang);
  const prefix = plan.from ? `${t.from}${lang === "fr" ? " " : ""}` : "";
  const half = price(plan.setup / 2);
  const amounts = { order: half, launch: half, monthly: `${price(plan.monthly)} ${t.perMonth}` };
  const total = price(firstYear(plan.setup, plan.monthly));

  const message = signMessage(
    [
      t.planMessage(name),
      ...t.bill.steps.map((s) => `• ${s.when}${lang === "fr" ? " " : ""}: ${prefix}${amounts[s.id]}`),
      `${t.bill.year}${lang === "fr" ? " " : ""}: ${prefix}${total} (${vat ? t.vatOn : t.vatOff})`,
    ].join("\n"),
    company,
    lang
  );

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase === "torn") doneRef.current?.focus({ preventScroll: true });
  }, [phase]);

  function print(id = planId) {
    clearTimeout(timer.current);
    setPlanId(id);
    setPhase("printed");
    setRun((r) => r + 1);
  }

  function pull(dy) {
    const paper = paperRef.current;
    if (!paper) return;
    const y = Math.max(0, dy);
    paper.style.setProperty("--pull", `${(y < TEAR_AT ? y * 0.45 : y - TEAR_AT * 0.55).toFixed(1)}px`);
    paper.style.setProperty("--twist", `${Math.min(y / 34, 5).toFixed(2)}deg`);
  }

  function tear() {
    drag.current = null;
    setPhase("falling");
    track("bill_tear", { lang, plan: planId });
    timer.current = setTimeout(() => setPhase("torn"), FALL_MS);
  }

  function onDown(e) {
    if (phase !== "printed") return;
    drag.current = { y: e.clientY, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    paperRef.current.classList.add("is-held");
  }

  function onMove(e) {
    if (!drag.current) return;
    drag.current.moved = e.clientY - drag.current.y;
    pull(drag.current.moved);
  }

  function onUp() {
    if (!drag.current) return;
    const { moved } = drag.current;
    drag.current = null;
    paperRef.current.classList.remove("is-held");
    if (moved >= TEAR_AT) tear();
    else pull(0);
  }

  return (
    <section className="pr-bill-section">
      <div className="pr-wrap pr-bill-grid">
        <div className="pr-bill-intro">
          <h2 className="pr-bill-title">{t.bill.title}</h2>
          <p className="pr-bill-lead">{t.bill.lead}</p>
          <div className="pr-bill-tabs" role="group" aria-label={t.bill.tabs}>
            {plans.map((p) => (
              <button type="button" className="pr-bill-tab" aria-pressed={p.id === planId} onClick={() => print(p.id)} key={p.id}>
                {t.plans[p.id].name}
              </button>
            ))}
          </div>
        </div>

        <div className="pr-printer">
          <span className="pr-printer-slot" aria-hidden="true" />
          <div className="pr-printer-out">
            <div className={`pr-paper is-${phase}`} key={run} ref={paperRef} inert={phase !== "printed"}>
              <div className={`pr-bill${run ? " is-printing" : ""}`}>
                <p className="pr-bill-head">
                  <span dir="auto">{company ? t.bill.headFor(company) : t.bill.head}</span>
                  <span>{vat ? t.vatOn : t.vatOff}</span>
                </p>
                <p className="pr-bill-line">
                  <span>{t.bill.creation(name)}</span>
                  <b>{price(plan.setup)}</b>
                </p>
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
                  <b>{total}</b>
                </p>
                {plan.from && <p className="pr-bill-note">{t.bill.fromNote}</p>}
                <button
                  type="button"
                  className="pr-tear"
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  onClick={(e) => e.detail === 0 && tear()}
                >
                  <span className="pr-tear-grip" aria-hidden="true" />
                  {t.bill.tear}
                </button>
              </div>
            </div>

            {phase === "torn" && (
              <div className="pr-torn" ref={doneRef} tabIndex={-1}>
                <p className="pr-torn-title">{t.bill.tornTitle}</p>
                <p className="pr-torn-text">{t.bill.tornText(name, prefix + total)}</p>
                <a className="pr-wa-btn pr-ask-btn pr-torn-send" href={waLink(message)} target="_blank" rel="noopener" onClick={() => track("plan_click", { lang, plan: planId, source: "bill" })}>
                  <WhatsApp /> {t.bill.send}
                </a>
                <button type="button" className="pr-torn-again" onClick={() => print()}>{t.bill.again}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
