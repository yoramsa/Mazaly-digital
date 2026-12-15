"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { vitrineLive } from "@/lib/content.vitrine";
import { NAME_MAX, setPersona, TINTS, usePersona } from "@/lib/persona";
import { track } from "@/lib/analytics";

export default function LiveVitrine({ lang }) {
  const t = vitrineLive[lang];
  const { name, draft, tint } = usePersona();
  const [sectorId, setSectorId] = useState(null);
  const stageRef = useRef(null);
  const sector = t.sectors.find((s) => s.id === sectorId);
  const shown = name || t.placeholder;

  function onMove(e) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    stageRef.current.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 34).toFixed(1)}deg`);
    stageRef.current.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height - 0.5) * -16).toFixed(1)}deg`);
  }

  function open(id) {
    setSectorId(id === sectorId ? null : id);
    track("vitrine_open", { lang, sector: id });
  }

  return (
    <section className="pr-live" aria-labelledby="pr-live-title">
      <div className="pr-wrap pr-live-grid">
        <div className="pr-live-head">
          <h2 className="pr-live-title" id="pr-live-title">{t.title}</h2>
          <p className="pr-live-lead">{t.lead}</p>
        </div>

        <div className="pr-live-stage" ref={stageRef} onPointerMove={onMove}>
          <Image className="pr-live-case" src="/images/vitrines/img01.webp" alt="" width={1672} height={941} sizes="(max-width: 759px) 160vw, 1160px" />
          <div className="pr-live-name" style={{ "--len": Math.max(shown.length, 5) }} aria-hidden="true">
            <span className={`pr-live-word${name ? "" : " is-empty"}`} dir="auto">{shown}</span>
            <span className="pr-live-word pr-live-mirror" dir="auto">{shown}</span>
          </div>

          {sector && (
            <div className="pr-live-site" key={sector.id}>
              <Image className="pr-live-photo" src={sector.image} alt="" width={1122} height={1402} sizes="(max-width: 759px) 92vw, 560px" />
              <div className="pr-live-bar">
                <b dir="auto">{shown}</b>
                <span>{t.menu.map((m) => <i key={m}>{m}</i>)}</span>
              </div>
              <div className="pr-live-copy">
                <p className="pr-live-line">{sector.line}</p>
                <span className="pr-live-cta">{sector.cta}</span>
              </div>
              <p className="pr-live-tag">{t.tag}</p>
            </div>
          )}
        </div>

        <div className="pr-live-panel">
          <label className="pr-live-label" htmlFor="pr-live-input">{t.label}</label>
          <input
            className="pr-live-input"
            id="pr-live-input"
            value={draft}
            maxLength={NAME_MAX}
            dir="auto"
            autoComplete="organization"
            enterKeyHint="done"
            placeholder={t.placeholder}
            onChange={(e) => setPersona({ name: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />

          <div className="pr-live-options">
            <div role="group" aria-labelledby="pr-live-sectors">
              <p className="pr-live-label" id="pr-live-sectors">{t.sectorLabel}</p>
              <div className="pr-live-chips">
                {t.sectors.map((s) => (
                  <button type="button" className="pr-live-chip" aria-pressed={s.id === sectorId} onClick={() => open(s.id)} key={s.id}>{s.label}</button>
                ))}
              </div>
            </div>
            <div role="group" aria-labelledby="pr-live-tints">
              <p className="pr-live-label" id="pr-live-tints">{t.tintLabel}</p>
              <div className="pr-live-tints">
                {TINTS.map((id) => (
                  <button type="button" className="pr-live-tint" data-tint={id} aria-pressed={id === tint} aria-label={t.tints[id]} onClick={() => setPersona({ tint: id })} key={id} />
                ))}
              </div>
            </div>
          </div>
          <p className="pr-live-note" aria-live="polite">{name ? t.follow(name) : t.privacy}</p>
        </div>
      </div>
    </section>
  );
}
