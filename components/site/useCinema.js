"use client";

import { useEffect } from "react";

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Plan de l'écran de l'ordinateur dans le rendu 3D : chaque calque glisse le long de sa normale.
const SCREEN = [0.800734, -0.00266841, 0, 0.000104913, 0.0618031, 0.756033, 0, -0.0000216237, 0, 0, 1, 0];
export const screenMatrix = (d) => `matrix3d(${SCREEN.join(",")},${(147.238 + 17.871 * d).toFixed(3)},${(129.134 - 89.5004 * d).toFixed(3)},0,${(1 - 0.118469 * d).toFixed(5)})`;

const SLOW_FRAME = 26;

function pickMode() {
  const asked = new URLSearchParams(window.location.search).get("motion");
  if (["full", "lite", "still"].includes(asked)) return asked;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "still";
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || navigator.connection?.saveData;
  return weak ? "lite" : "full";
}

function createSequence(canvas) {
  const { base, count } = canvas.dataset;
  const total = Number(count);
  const size = window.innerWidth < 760 ? "m" : "l";
  const frames = new Array(total);
  const context = canvas.getContext("2d");
  let started = false;
  let drawn = -1;
  let dead = false;

  function nearest(i) {
    for (let k = 0; k < total; k++) {
      if (frames[i - k]) return i - k;
      if (frames[i + k]) return i + k;
    }
    return -1;
  }

  return {
    destroy() {
      dead = true;
    },
    async load() {
      if (started) return;
      started = true;
      const order = [...Array(total).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
      for (const i of order) {
        if (dead) return;
        const image = new Image();
        image.src = `${base}-${size}-${String(i).padStart(2, "0")}.webp`;
        try {
          await image.decode();
          frames[i] = image;
        } catch {}
      }
      drawn = -1;
    },
    draw(t) {
      const position = t * (total - 1);
      const i = nearest(Math.round(position));
      if (i < 0 || i === drawn) return;
      const image = frames[i];
      if (canvas.width !== image.naturalWidth) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);
      drawn = i;
      canvas.classList.add("is-ready");
    },
  };
}

export function useCinema(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    let mode = pickMode();
    const locked = window.location.search.includes("motion=");
    root.dataset.motion = mode;

    const reveals = [...root.querySelectorAll("[data-reveal]")];
    const fitScreens = () => root.querySelectorAll(".ct-canvas").forEach((node) => node.style.setProperty("--k", (node.parentElement.clientWidth / 1400).toFixed(5)));
    if (mode === "still") {
      reveals.forEach((el) => el.classList.add("is-in"));
      fitScreens();
      window.addEventListener("resize", fitScreens);
      return () => window.removeEventListener("resize", fitScreens);
    }

    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          seen.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    reveals.forEach((el) => seen.observe(el));

    const rtl = document.documentElement.dir === "rtl" ? -1 : 1;
    const scenes = [...root.querySelectorAll("[data-scene]")].map((el) => ({
      el,
      live: false,
      top: 0,
      height: 1,
      moves: [...el.querySelectorAll("[data-move]")].map((node) => {
        const [x = 0, y = 0, scale = 0, rotate = 0] = node.dataset.move.split(",").map(Number);
        return { node, x: x * rtl, y, scale, rotate };
      }),
      stage: el.querySelector("[data-stage]"),
      stageTop: 0,
      stageHeight: 1,
      planes: [...el.querySelectorAll("[data-plane]")].map((node) => ({ node, d: Number(node.dataset.plane) })),
      dims: [...el.querySelectorAll("[data-dim]")],
      sequences: [...el.querySelectorAll("canvas[data-base]")].map((node) => createSequence(node)),
      under: el.dataset.enter === "under" ? el.querySelector("[data-inner]") : null,
      aperture: el.dataset.enter === "aperture" ? el.querySelector("[data-inner]") : null,
    }));

    let view = window.innerHeight;
    let y = window.scrollY;
    let frame = 0;
    let last = 0;
    let slow = 0;

    function measure() {
      view = window.innerHeight;
      fitScreens();
      scenes.forEach((s) => {
        const box = s.el.getBoundingClientRect();
        s.top = box.top + window.scrollY;
        s.height = box.height;
        if (s.stage) {
          const stage = s.stage.getBoundingClientRect();
          s.stageTop = stage.top + window.scrollY;
          s.stageHeight = stage.height;
        }
      });
      wake();
    }

    function paint(s) {
      const p = clamp((y + view - s.top) / (view + s.height));
      const local = clamp((y + view - s.stageTop) / (view + s.stageHeight));
      const c = p - 0.5;
      const unit = view / 100;
      s.moves.forEach((m) => {
        m.node.style.transform = `translate3d(${(m.x * c * unit).toFixed(2)}px,${(m.y * c * unit).toFixed(2)}px,0) scale(${(1 + m.scale * c).toFixed(4)}) rotate(${(m.rotate * c).toFixed(3)}deg)`;
      });
      if (s.planes.length) {
        const open = ease(0.3, 0.5, local) - ease(0.6, 0.82, local);
        s.planes.forEach((plane) => {
          plane.node.style.transform = screenMatrix(plane.d * open);
        });
      }
      const enter = clamp((p * (view + s.height)) / view);
      if (s.under) s.under.style.transform = enter >= 1 ? "none" : `translate3d(0,${((enter - 1) * 34).toFixed(2)}vh,0)`;
      if (s.aperture) {
        const left = 1 - ease(0, 0.85, enter);
        s.aperture.style.clipPath = left <= 0.001 ? "none" : `inset(0 ${(left * 9).toFixed(2)}vw round ${(left * 44).toFixed(1)}px ${(left * 44).toFixed(1)}px 0 0)`;
      }
      s.dims.forEach((node) => {
        node.style.opacity = (1 - ease(0.1, 0.4, local)).toFixed(3);
      });
      if (mode === "full") s.sequences.forEach((q) => q.draw(clamp((local - 0.16) / 0.62)));
    }

    function tick(time) {
      frame = 0;
      const delta = last ? time - last : 0;
      last = time;
      if (mode === "full" && delta > SLOW_FRAME && delta < 200) slow += 1;
      else if (slow > 0) slow -= 0.25;
      if (slow > 24 && !locked) {
        mode = "lite";
        root.dataset.motion = mode;
      }
      const gap = window.scrollY - y;
      const jump = mode === "lite" || Math.abs(gap) > view * 1.5 || Math.abs(gap) < 0.4;
      y = jump ? window.scrollY : y + gap * Math.min(0.6, 0.17 * Math.max(1, delta / 16.7));
      scenes.forEach((s) => s.live && paint(s));
      if (y !== window.scrollY) wake();
      else last = 0;
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((done) => window.addEventListener("load", done, { once: true }));
    const near = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const s = scenes.find((item) => item.el === e.target);
          if (e.isIntersecting && mode === "full") loaded.then(() => s.sequences.forEach((q) => q.load().then(wake)));
        });
      },
      { rootMargin: "120% 0px" }
    );
    const on = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const s = scenes.find((item) => item.el === e.target);
          s.live = e.isIntersecting;
          s.el.classList.toggle("is-live", s.live);
        });
        wake();
      },
      { rootMargin: "12% 0px" }
    );
    scenes.forEach((s) => {
      near.observe(s.el);
      on.observe(s.el);
    });

    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      near.disconnect();
      on.disconnect();
      ro.disconnect();
      scenes.forEach((s) => s.sequences.forEach((q) => q.destroy()));
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", measure);
    };
  }, [rootRef]);
}
