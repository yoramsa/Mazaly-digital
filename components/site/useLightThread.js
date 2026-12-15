"use client";

import { useEffect } from "react";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Courbe de séparation clair / sombre, en fractions de la largeur et de la hauteur de la vague.
const WAVE = [[-0.12, 1.02], [-0.03, 0.86], [0.08, 0.72], [0.2, 0.84], [0.33, 0.78], [0.46, 0.42], [0.58, 0.1], [0.72, 0.1], [0.86, 0.24], [0.95, 0.2], [1.04, 0], [1.12, -0.14]];
const SKEW = [
  [[4, 16], [-2, 2], [-12, -12], [6, -2]],
  [[2, 14], [-2, 4], [-6, -2], [6, -4]],
  [[2, 18], [-4, 2], [-10, -4], [4, -12]],
];

function smooth(points) {
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  return d + curve(points);
}

function curve(points) {
  let d = "";
  const last = points.length - 1;
  const heading = (i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(last, i + 1)];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
  };
  for (let i = 0; i < last; i++) {
    const b = points[i];
    const c = points[i + 1];
    const reach = Math.hypot(c[0] - b[0], c[1] - b[1]) / 3;
    const u = heading(i);
    const v = heading(i + 1);
    d += `C${(b[0] + u[0] * reach).toFixed(1)} ${(b[1] + u[1] * reach).toFixed(1)} ${(c[0] - v[0] * reach).toFixed(1)} ${(c[1] - v[1] * reach).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}

function cardPath(w, h, index, rtl, soft) {
  const k = soft ? 0.5 : 1;
  const [tl, tr, br, bl] = SKEW[index];
  let corners = [
    [bl[0] * k, h + bl[1] * k],
    [tl[0] * k, tl[1] * k],
    [w + tr[0] * k, tr[1] * k],
    [w + br[0] * k, h + br[1] * k],
  ];
  if (rtl) corners = corners.map(([x, y]) => [w - x, y]);
  const r = 34;
  let d = "";
  corners.forEach((c, i) => {
    const prev = corners[(i + 3) % 4];
    const next = corners[(i + 1) % 4];
    const near = (p) => {
      const l = Math.hypot(p[0] - c[0], p[1] - c[1]);
      return [c[0] + ((p[0] - c[0]) * r) / l, c[1] + ((p[1] - c[1]) * r) / l];
    };
    const [a, b] = [near(prev), near(next)];
    d += `${i ? "L" : "M"}${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  });
  return `${d}Z`;
}

export function useLightThread(stageRef) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = document.documentElement.dir === "rtl";
    const wave = stage.querySelector("[data-wave]");
    const fill = stage.querySelector("[data-wave-fill]");
    const svg = stage.querySelector("[data-thread]");
    const strands = [...svg.querySelectorAll("path")];
    const tone = svg.querySelector("linearGradient");
    const cards = [...stage.querySelectorAll("[data-card]")].map((el) => ({ el, paths: [...el.querySelectorAll("[data-shape] path")], lit: [...el.querySelectorAll("[data-lit]")] }));
    const button = stage.querySelector("[data-pulse]");

    let top = 0;
    let total = 1;
    let samples = [];
    let windows = [];
    let wide = false;
    let waveEnd = 0;
    let waveHeight = 0;
    let area = { top: 0, bottom: 1 };
    let reached = 0;
    let shown = 0;
    let frame = 0;
    let last = 0;
    let done = false;

    function lengthAt(test) {
      const found = samples.find((s) => s[2] >= waveEnd && test(s));
      return found ? found[2] : total;
    }

    function layout() {
      const box = stage.getBoundingClientRect();
      const w = box.width;
      const h = box.height;
      waveHeight = wave.getBoundingClientRect().height;
      top = box.top + window.scrollY;
      wide = w >= 900;
      const mirror = (x) => (rtl ? w - x : x);

      const crest = WAVE.map(([x, y]) => [mirror(x * w), y * waveHeight - waveHeight]);
      const ordered = [...crest].sort((a, b) => a[0] - b[0]);
      wave.setAttribute("viewBox", `0 0 ${w} ${waveHeight + 2}`);
      fill.setAttribute("d", `${smooth(ordered.map(([x, y]) => [x, y + waveHeight]))}L${w} ${waveHeight + 2}L0 ${waveHeight + 2}Z`);

      const rects = cards.map(({ el }) => {
        const r = el.getBoundingClientRect();
        return { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top, width: r.width, height: r.height };
      });
      cards.forEach((card, i) => {
        const d = cardPath(rects[i].width, rects[i].height, i, rtl, !wide);
        card.paths.forEach((p) => p.setAttribute("d", d));
        card.size = card.paths[0].getTotalLength();
      });

      // Le fil part du côté du M, suit la vague, puis passe au pied des offres.
      const ride = [...crest].reverse().slice(1);
      const first = rects[0];
      const lastCard = rects[rects.length - 1];
      let path;
      if (wide) {
        const out = Math.min(58, Math.max(14, (rtl ? w - first.right : first.left) - 8));
        const start = rtl ? first.right : first.left;
        const end = rtl ? lastCard.left : lastCard.right;
        const s = rtl ? -1 : 1;
        const base = Math.max(...rects.map((r) => r.bottom));
        const span = (end - start) * s;
        const at = (f, y) => [start + s * span * f, y];
        path = [
          ...ride,
          [start - s * (out + 26), first.top + first.height * 0.42],
          [start - s * out, base - 128],
          [start - s * out * 0.2, base - 48],
          at(0.14, base + 4),
          at(0.32, base + 30),
          at(0.52, base + 36),
          at(0.72, base + 22),
          at(0.88, base - 12),
          [end + s * out * 0.35, base - 72],
          [end + s * out * 0.92, base - 138],
          [end + s * out * 0.86, base - 188],
          [end + s * out * 0.42, base - 214],
          [end - s * 2, base - 222],
        ];
      } else {
        const a = rtl ? w - 7 : 7;
        const b = rtl ? 7 : w - 7;
        path = [...ride.slice(0, -1), [a, first.top - 34], [a, first.top + 60], [a, first.bottom - 40]];
        let side = a;
        rects.forEach((r, i) => {
          const next = rects[i + 1];
          const gap = next ? (r.bottom + next.top) / 2 : r.bottom + 30;
          const other = side === a ? b : a;
          path.push([side, r.bottom - 6], [side + (other - side) * 0.2, gap - 14], [side + (other - side) * 0.8, gap + 12]);
          if (next) path.push([other, next.top + 22], [other, next.bottom - 40]);
          else path.push([other, gap + 26]);
          side = other;
        });
      }
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const d = smooth(path);
      strands.forEach((p) => p.setAttribute("d", d));
      tone.setAttribute("x1", wide ? mirror(0) : 0);
      tone.setAttribute("x2", wide ? mirror(w) : 0);
      tone.setAttribute("y1", 0);
      tone.setAttribute("y2", wide ? 0 : h);

      const guide = strands[0];
      total = guide.getTotalLength();
      const count = wide ? 220 : 360;
      samples = Array.from({ length: count + 1 }, (_, i) => {
        const l = (total * i) / count;
        const p = guide.getPointAtLength(l);
        return [p.x, p.y, l];
      });
      waveEnd = 0;
      const rideLast = ride[ride.length - (wide ? 1 : 2)];
      waveEnd = samples.reduce((best, s) => (Math.hypot(s[0] - rideLast[0], s[1] - rideLast[1]) < best[0] ? [Math.hypot(s[0] - rideLast[0], s[1] - rideLast[1]), s[2]] : best), [1e9, 0])[1];
      area = { top: first.top, bottom: lastCard.bottom };
      windows = rects.map((r) => {
        if (!wide) return [lengthAt((s) => s[1] >= r.top - 10), lengthAt((s) => s[1] >= r.top + r.height * 0.62)];
        const inside = (edge) => (s) => s[1] > area.bottom - 60 && (rtl ? s[0] <= edge : s[0] >= edge);
        return rtl ? [lengthAt(inside(r.right)), lengthAt(inside(r.left + r.width * 0.12))] : [lengthAt(inside(r.left)), lengthAt(inside(r.right - r.width * 0.12))];
      });
      strands.forEach((p) => p.setAttribute("stroke-dasharray", `${total} ${total}`));
      cards.forEach((card) => card.lit.forEach((p) => p.setAttribute("stroke-dasharray", `${card.size} ${card.size}`)));
      stage.classList.add("is-drawn");
      if (done || still) finish();
      else {
        paint();
        wake();
      }
    }

    function wanted() {
      const line = window.scrollY + window.innerHeight * 0.74 - top;
      const ride = clamp((line + waveHeight * 1.5) / (waveHeight * 1.5 + 60));
      if (line < area.top - 40) return ride * waveEnd;
      if (wide) return waveEnd + clamp((line - area.top - 30) / (area.bottom - area.top - 60)) * (total - waveEnd);
      if (line >= area.bottom) return total;
      let length = waveEnd;
      for (const s of samples) if (s[2] >= waveEnd && s[1] <= line) length = s[2];
      return length;
    }

    function paint() {
      strands.forEach((p) => p.setAttribute("stroke-dashoffset", (total - shown).toFixed(1)));
      cards.forEach((card, i) => {
        const [from, to] = windows[i];
        const part = clamp((shown - from) / Math.max(1, to - from));
        if (part === card.part) return;
        card.part = part;
        card.lit.forEach((p) => p.setAttribute("stroke-dashoffset", (card.size * (1 - part)).toFixed(1)));
        card.el.classList.toggle("is-lit", part > 0);
      });
    }

    function finish() {
      shown = total;
      reached = total;
      cards.forEach((card) => (card.part = null));
      paint();
      if (!done && !still) button?.classList.add("is-pulsed");
      done = true;
    }

    function tick(time) {
      frame = 0;
      const delta = last ? Math.min(60, time - last) : 16;
      last = time;
      reached = Math.max(reached, wanted());
      const gap = reached - shown;
      shown += gap * Math.min(0.5, 0.085 * (delta / 16.7));
      if (gap < 1.5) shown = reached;
      if (shown >= total - 1.5) {
        finish();
        return;
      }
      paint();
      if (shown !== reached) wake();
      else last = 0;
    }

    function wake() {
      if (!frame && !done) frame = requestAnimationFrame(tick);
    }

    const reveal = [...stage.querySelectorAll("[data-crystal]")];
    let seen = null;
    if (still || !("IntersectionObserver" in window)) reveal.forEach((el) => el.classList.add("is-in"));
    else {
      seen = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("is-in");
            seen.unobserve(e.target);
          }),
        { threshold: 0.35 }
      );
      reveal.forEach((el) => seen.observe(el));
    }

    let width = 0;
    let height = 0;
    const ro = new ResizeObserver(() => {
      const box = stage.getBoundingClientRect();
      if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
      const ratio = shown / total;
      ({ width, height } = box);
      layout();
      if (!done) {
        shown = ratio * total;
        reached = shown;
        paint();
        wake();
      }
    });
    ro.observe(stage);
    window.addEventListener("scroll", wake, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      seen?.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [stageRef]);
}
