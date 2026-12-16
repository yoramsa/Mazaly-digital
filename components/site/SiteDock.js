"use client";

import { useEffect, useRef, useState } from "react";

// Barre de navigation numérotée de l'ancien site (pastille glissante, progression, dock mobile),
// reprise avec les mêmes classes mz-dock* ; hrefBase permet de pointer vers l'accueil depuis
// les pages secondaires. Le style clair est défini dans site.css sous .pr-root.
export default function SiteDock({ items, label, hrefBase = "", current = null, onActive }) {
  const navRef = useRef(null);
  const listRef = useRef(null);
  const indicatorRef = useRef(null);
  const pinned = useRef(false);
  const [active, setActive] = useState(current);
  const [docked, setDocked] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    onActive?.(active);
  }, [active, onActive]);

  useEffect(() => {
    const sections = items.map((it) => document.getElementById(it.id)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && !pinned.current && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    const release = () => {
      if (!pinned.current) return;
      pinned.current = false;
      sections.forEach((s) => {
        io.unobserve(s);
        io.observe(s);
      });
    };
    const gestures = ["wheel", "touchmove", "keydown"];
    gestures.forEach((name) => window.addEventListener(name, release, { passive: true }));
    return () => {
      io.disconnect();
      gestures.forEach((name) => window.removeEventListener(name, release));
    };
  }, [items]);

  useEffect(() => {
    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      navRef.current?.style.setProperty("--nav-progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
      setDocked(y > window.innerHeight * 0.5);
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const isField = (el) => el instanceof Element && el.matches("input, textarea, select");
    const onIn = (e) => isField(e.target) && setTyping(true);
    const onOut = (e) => isField(e.target) && setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    function place() {
      const link = active && list.querySelector(`[data-id="${active}"]`);
      if (!link) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "1";
      indicator.style.width = `${link.offsetWidth}px`;
      // offsetLeft est relatif au bord gauche de la liste, y compris en RTL
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    }
    place();
    const ro = new ResizeObserver(place);
    list.querySelectorAll("a").forEach((a) => ro.observe(a));
    return () => ro.disconnect();
  }, [active]);

  return (
    <nav className={`mz-dock${docked ? " is-docked" : ""}${typing ? " is-hidden" : ""}`} aria-label={label} ref={navRef}>
      <ul className="mz-dock-list" ref={listRef}>
        <li className="mz-dock-indicator" ref={indicatorRef} aria-hidden="true" />
        {items.map((it) => {
          const isActive = active === it.id;
          return (
            <li key={it.id}>
              <a
                href={it.href || `${hrefBase}#${it.id}`}
                data-id={it.id}
                className={`mz-dock-link${isActive ? " is-active" : ""}`}
                aria-current={isActive ? (it.href ? "page" : "location") : undefined}
                onClick={() => {
                  pinned.current = true;
                  setActive(it.id);
                }}
              >
                <span className="mz-dock-num" aria-hidden="true">{it.num}</span>
                <span className="mz-dock-label">
                  <span className="mz-dock-label-full">{it.label}</span>
                  <span className="mz-dock-label-short">{it.short}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <span className="mz-dock-progress" aria-hidden="true" />
    </nav>
  );
}
