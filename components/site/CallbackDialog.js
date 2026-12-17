"use client";

import "@/app/callback.css";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Close } from "@/components/site/SiteIcons";
import { cardPath } from "@/components/site/useLightThread";
import { exactWithVat, formatPrice, plans } from "@/data/plans";
import { pricing } from "@/lib/content.pricing";
import { track } from "@/lib/analytics";
import { callback } from "@/lib/content.callback";
import { cleanFirstName, COMMENT_MAX, normalizePhone } from "@/lib/phone";
import { waLink, whatsappDisplay } from "@/lib/site";

const GLOW = [[34, 0.04], [24, 0.06], [15, 0.11], [9.5, 0.2], [5.5, 1]];
const EASE = "cubic-bezier(0.5, 0.05, 0.2, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function run(paths, d, frames, options) {
  paths.forEach((path) => {
    path.getAnimations().forEach((a) => a.cancel());
    path.setAttribute("d", d);
  });
  const total = paths[0].getTotalLength();
  const steps = frames(total).map(([offset, tail, head]) => ({
    offset,
    strokeDasharray: `${Math.max(0.01, head - tail)} ${total * 2}`,
    strokeDashoffset: `${-tail}`,
  }));
  return Promise.all(paths.map((path) => path.animate(steps, { fill: "both", easing: EASE, ...options }).finished.catch(() => {})));
}

function rest(paths, d) {
  paths.forEach((path) => {
    path.getAnimations().forEach((a) => a.cancel());
    path.setAttribute("d", d);
  });
}

export default function CallbackDialog({ lang, vat = false, planId, planName, crystal, tone, origin, source, onClose }) {
  const t = callback[lang];
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const threadRef = useRef(null);
  const fillRef = useRef(null);
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const doneRef = useRef(null);
  const markRef = useRef(null);
  const openedAt = useRef(0);
  const locked = useRef(false);
  const alive = useRef(true);
  const moving = useRef(false);
  const [values, setValues] = useState({ firstName: "", phone: "", comment: "", website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [sent, setSent] = useState(null);
  const look = planId || "business";
  const index = plans.findIndex((plan) => plan.id === look);
  const rtl = lang === "he";
  const plan = plans.find((item) => item.id === planId);
  let priceLine = "";
  if (plan) {
    const text = pricing[lang];
    const price = (amount) => `${plan.from ? `${text.from}${text.fromGap}` : ""}${formatPrice(vat ? exactWithVat(amount) : amount, lang)}`;
    priceLine = plan.monthly ? text.priceLineSub(price(plan.setup), price(plan.monthly)) : text.priceLine(price(plan.setup));
    if (vat) priceLine = priceLine.replace(lang === "fr" ? "HT" : text.vatLongOff, lang === "fr" ? "TTC" : text.vatLongOn);
  }

  const outline = useCallback(() => {
    const { offsetWidth: w, offsetHeight: h } = panelRef.current;
    return cardPath(w, h, index, rtl, window.innerWidth < 900);
  }, [index, rtl]);
  const strands = () => [...threadRef.current.querySelectorAll("[data-strand]")];

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.classList.contains("is-closing")) return;
    dialog.classList.add("is-closing");
    setTimeout(() => dialog.close(), calm() ? 0 : 260);
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const root = document.documentElement;
    const gutter = window.innerWidth - root.clientWidth;
    const before = [root.style.overflow, root.style.paddingInlineEnd];
    alive.current = true;
    if (!dialog.open) dialog.showModal();
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingInlineEnd = `${gutter}px`;
    openedAt.current = performance.now();

    const shape = outline();
    const paths = strands();
    fillRef.current.setAttribute("d", shape);
    panel.focus({ preventScroll: true });

    if (calm()) rest(paths, shape);
    else {
      const box = panel.getBoundingClientRect();
      const [, x, y] = shape.match(/^M(\S+) ([^Q]+)/).map(Number);
      const from = [origin.x - box.left, origin.y - box.top];
      const side = rtl ? -1 : 1;
      const bend = Math.max(90, Math.abs(from[1] - y) * 0.6);
      const lead = `M${from[0]} ${from[1]}C${from[0]} ${from[1] + bend} ${x + side * Math.max(140, box.width * 0.6)} ${y + 8} ${x} ${y}`;
      paths[0].setAttribute("d", lead);
      const start = paths[0].getTotalLength();
      panel.style.setProperty("--cb-x", `${x}px`);
      panel.style.setProperty("--cb-y", `${y}px`);
      moving.current = true;
      run(paths, lead + shape.replace(/^M/, "L").replace("Z", `L${x} ${y}`), (total) => [[0, 0, 0], [0.4, 0, total * 0.46], [1, start, total]], { duration: 1250 }).then(() => {
        moving.current = false;
        if (alive.current) rest(paths, outline());
      });
    }
    dialog.classList.add("is-open");

    const focusTimer = setTimeout(() => {
      if (alive.current && matchMedia("(hover: hover) and (pointer: fine)").matches) nameRef.current?.focus({ preventScroll: true });
    }, calm() ? 0 : 900);

    const observer = new ResizeObserver(() => {
      const next = outline();
      fillRef.current?.setAttribute("d", next);
      if (!moving.current) rest(strands(), next);
    });
    observer.observe(panel);

    return () => {
      alive.current = false;
      clearTimeout(focusTimer);
      observer.disconnect();
      [root.style.overflow, root.style.paddingInlineEnd] = before;
    };
  }, [outline, origin, rtl]);

  useEffect(() => {
    if (status !== "success") return;
    doneRef.current?.focus({ preventScroll: true });
    const paths = strands();
    const mark = [...markRef.current.querySelectorAll("path")];
    const panel = panelRef.current;
    const box = panel.getBoundingClientRect();
    const seat = markRef.current.parentElement.getBoundingClientRect();
    const frame = markRef.current.getBoundingClientRect();
    const r = 44;
    const cx = seat.left - frame.left + seat.width / 2;
    const cy = seat.top - frame.top + seat.height / 2;
    const at = (x, y) => `${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`;
    const sign = `M${at(1.08, -0.86)}L${at(-0.14, 0.44)}L${at(-0.87, -0.49)}A${r} ${r} 0 1 0 ${at(-0.86, -0.51)}`;

    if (calm()) {
      rest(mark, sign);
      return;
    }
    const shape = outline();
    const [, x, y] = shape.match(/^M(\S+) ([^Q]+)/).map(Number);
    const base = [x + box.left - frame.left, y + box.top - frame.top];
    const lead = `M${base[0]} ${base[1]}C${cx + (rtl ? -1 : 1) * box.width * 0.42} ${base[1] - 10} ${at(2.6, -2.25)} ${at(1.08, -0.86)}`;
    (async () => {
      moving.current = true;
      await run(paths, shape, (total) => [[0, 0, total], [1, total, total]], { duration: 620 });
      if (!alive.current) return;
      mark[0].setAttribute("d", lead);
      const start = mark[0].getTotalLength();
      panel.classList.add("is-tied");
      await run(mark, lead + sign.replace(/^M/, "L"), (total) => [[0, 0, 0], [0.5, start * 0.35, start + (total - start) * 0.3], [1, start, total]], { duration: 1150 });
      if (!alive.current) return;
      rest(mark, sign);
      await run(paths, outline(), (total) => [[0, 0, 0], [1, 0, total]], { duration: 800 });
      moving.current = false;
      if (!alive.current) return;
      rest(paths, outline());
      panel.classList.add("is-glowing");
    })();
  }, [status, outline, rtl]);

  useEffect(() => {
    const runner = threadRef.current.querySelector("[data-runner]");
    if (status !== "sending" || calm()) return;
    run([runner], outline(), (total) => [[0, 0, total * 0.12], [1, total * 0.88, total]], { duration: 1300, iterations: Infinity, easing: "linear" });
    return () => rest([runner], "");
  }, [status, outline]);

  const field = (key) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  async function submit(event) {
    event.preventDefault();
    if (locked.current) return;
    const firstName = cleanFirstName(values.firstName);
    const phone = normalizePhone(values.phone, lang);
    setErrors({ firstName: firstName ? "" : t.firstNameError, phone: phone ? "" : t.phoneError });
    if (!firstName || !phone) {
      (firstName ? phoneRef : nameRef).current.focus();
      return;
    }
    locked.current = true;
    setStatus("sending");
    const wait = 1300 - (performance.now() - openedAt.current);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    let next = "error";
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId || "project", firstName, phone, comment: values.comment, lang, website: values.website, elapsed: Math.round(performance.now() - openedAt.current) }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(24000) : undefined,
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.ok === true) next = "success";
      else if (res.status === 429) next = "limited";
    } catch {}
    if (next === "success") track("callback_submit", { lang, plan: planId || "project", source });
    else locked.current = false;
    if (!alive.current) return;
    if (next === "success") {
      panelRef.current.style.minHeight = `${panelRef.current.offsetHeight}px`;
      setSent({ firstName, phone: values.phone.trim() });
    }
    setStatus(next);
  }

  const sending = status === "sending";
  const input = (key, ref, extra) => (
    <div className="cb-field">
      <label htmlFor={`cb-${key}`}>{t[key]}</label>
      <input
        id={`cb-${key}`}
        name={key}
        ref={ref}
        value={values[key]}
        onChange={field(key)}
        readOnly={sending}
        required
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `cb-${key}-error` : undefined}
        {...extra}
      />
      {errors[key] && <p className="cb-error" id={`cb-${key}-error`}>{errors[key]}</p>}
    </div>
  );

  return (
    <dialog
      className="cb"
      ref={dialogRef}
      aria-labelledby={sent ? "cb-done" : "cb-plan"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={onClose}
      onPointerDown={(event) => event.target.hasAttribute("data-veil") && close()}
    >
      <div className="cb-scroll" data-veil>
        <div className={`cb-panel cb-${look}`} ref={panelRef} tabIndex={-1}>
          <svg className="cb-shape cb-fill" aria-hidden="true">
            <defs>
              <linearGradient id="cb-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.15" stopColor={tone.fill[0]} />
                <stop offset="1" stopColor={tone.fill[1]} />
              </linearGradient>
            </defs>
            <path ref={fillRef} fill="url(#cb-fill)" />
          </svg>
          <svg className="cb-shape cb-thread" ref={threadRef} aria-hidden="true">
            <defs>
              <linearGradient id="cb-line" x1="0" y1="0" x2="1" y2="1">
                {tone.line.map((color, i) => <stop offset={i / 2} stopColor={color} key={color} />)}
              </linearGradient>
            </defs>
            {GLOW.map(([size, opacity]) => <path data-strand stroke="url(#cb-line)" strokeWidth={size} strokeOpacity={opacity} key={size} />)}
            <path data-strand stroke="#fff" strokeWidth="1.8" strokeOpacity="0.85" />
            <path data-runner stroke="#fff" strokeWidth="5" />
          </svg>
          <span className="cb-crystal" aria-hidden="true">
            <Image src={`/images/tarifs/cristal-${look}.webp`} alt="" width={crystal[0]} height={crystal[1]} sizes="(max-width: 899px) 240px, 440px" quality={82} />
          </span>
          <button className="cb-close" type="button" aria-label={t.close} onClick={close}><Close /></button>

          {sent ? (
            <div className="cb-done">
              <span className="cb-seat" aria-hidden="true">
                <svg className="cb-mark" ref={markRef}>
                  {GLOW.map(([size, opacity]) => <path stroke="url(#cb-line)" strokeWidth={size} strokeOpacity={opacity} key={size} />)}
                  <path stroke="#fff" strokeWidth="1.8" strokeOpacity="0.85" />
                </svg>
              </span>
              <h2 id="cb-done" ref={doneRef} tabIndex={-1}>{t.doneTitle(sent.firstName)}</h2>
              <p>{t.doneText} <bdi dir="ltr">{sent.phone}</bdi></p>
            </div>
          ) : (
            <form className="cb-form" onSubmit={submit} noValidate>
              {planId && <p className="cb-selected">{t.selected}</p>}
              <h2 className="cb-plan" id="cb-plan" lang={planId ? "en" : lang}>{planName || t.project}</h2>
              {priceLine && <p className="cb-price">{priceLine}</p>}
              {input("firstName", nameRef, { type: "text", autoComplete: "given-name", autoCapitalize: "words", maxLength: 50, enterKeyHint: "next" })}
              {input("phone", phoneRef, { type: "tel", inputMode: "tel", autoComplete: "tel", dir: "ltr", maxLength: 30, enterKeyHint: "send" })}
              <div className="cb-field">
                <label htmlFor="cb-comment">{t.comment} <small>({t.optional})</small></label>
                <textarea id="cb-comment" name="comment" rows={2} maxLength={COMMENT_MAX} value={values.comment} onChange={field("comment")} readOnly={sending} />
              </div>
              <input className="cb-trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={field("website")} />
              <div className="cb-alert" role="alert">
                {(status === "error" || status === "limited") && (
                  <p className="cb-error">{t[status]} <a href={waLink()} target="_blank" rel="noopener"><bdi dir="ltr">{whatsappDisplay}</bdi></a></p>
                )}
              </div>
              <button className="cb-submit" type="submit" aria-disabled={sending}>{sending ? t.sending : t.submit}</button>
              <p className="cb-free">{t.free}</p>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
