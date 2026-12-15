"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import VitrineModal from "@/components/VitrineModal";
import { effectById } from "@/components/vitrine-effects";
import { CarouselNav, useCarousel } from "@/components/site/Carousel";
import { ArrowRight, ArrowUpRight } from "@/components/site/SiteIcons";

// Réutilise les vrais effets du portfolio (vidéos, canvas) : montés seulement quand la carte est
// visible, démontés quand elle sort de l'écran, et jamais si l'utilisateur limite les animations
// ou les données. Sans effet disponible (ex. Hanouka Party) ou sans IO : image statique.
function WorkMedia({ item, sizes, priority }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);
  const Effect = item.vitrine ? effectById[item.id] : null;

  useEffect(() => {
    const el = ref.current;
    if (!el || !Effect || !("IntersectionObserver" in window)) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const saveData = navigator.connection?.saveData;
    if (reduce || saveData) return;
    const io = new IntersectionObserver((entries) => setLive(entries[0].isIntersecting), { rootMargin: "0px", threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [Effect]);

  return (
    <div className="pr-work-media" ref={ref}>
      {live && Effect ? (
        <Effect item={item.vitrine} />
      ) : (
        <Image src={item.image} alt={item.alt} fill sizes={sizes} quality={90} loading={priority ? "eager" : "lazy"} />
      )}
      <span className="pr-work-badge">{item.category}</span>
    </div>
  );
}

// Carte de réalisation avec de vraies captures du site client dans des mockups (ordinateur + smartphones).
function ShowcaseCard({ item, a11y }) {
  const { laptop, home, products, dates } = item.devices;
  return (
    <article className="pr-work pr-work-showcase">
      <div className="pr-hj-stage rv">
        <div className="pr-hj-device pr-hj-laptop">
          <div className="pr-hj-laptop-screen">
            <Image src={laptop.src} alt={laptop.alt} width={laptop.width} height={laptop.height} sizes="(min-width: 760px) 840px, 1px" quality={90} />
          </div>
          <span className="pr-hj-laptop-base" aria-hidden="true"></span>
        </div>
        <div className="pr-hj-device pr-hj-phone pr-hj-phone-home">
          <div className="pr-hj-phone-screen">
            <Image src={home.src} alt={home.alt} width={home.width} height={home.height} sizes="(max-width: 759px) 34vw, 1px" quality={90} />
          </div>
        </div>
        <div className="pr-hj-device pr-hj-phone pr-hj-phone-products">
          <div className="pr-hj-phone-screen">
            <Image src={products.src} alt={products.alt} width={products.width} height={products.height} sizes="(max-width: 759px) 34vw, 280px" quality={90} />
          </div>
        </div>
        <div className="pr-hj-device pr-hj-phone pr-hj-phone-dates">
          <div className="pr-hj-phone-screen">
            <Image src={dates.src} alt={dates.alt} width={dates.width} height={dates.height} sizes="(min-width: 760px) 280px, 1px" quality={90} />
          </div>
        </div>
        <span className="pr-work-badge pr-hj-badge-media">{item.category}</span>
      </div>
      <div className="pr-hj-copy">
        <span className="pr-work-badge pr-hj-badge-copy">{item.category}</span>
        <h3 className="pr-work-title pr-hj-title">{item.name}</h3>
        <p className="pr-hj-desc">{item.desc}</p>
        <a className="pr-btn pr-btn-primary pr-hj-btn" href={item.url} target="_blank" rel="noopener noreferrer">
          {item.cta} <ArrowUpRight className="pr-btn-icon" />
          <span className="pr-sr">{a11y.newTab}</span>
        </a>
      </div>
    </article>
  );
}

export default function SiteCreations({ content, a11y, dir }) {
  const [openItem, setOpenItem] = useState(null);
  const { trackRef, pages, page, goTo } = useCarousel(dir);

  return (
    <section className="pr-creations" id="creations" data-wa-hide>
      <div className="pr-wrap">
        <div className="pr-head rv">
          <h2 className="pr-h2 pr-h2-light">{content.title}</h2>
          <a className="pr-aside pr-aside-light pr-only-desktop" href="#contact">
            <span>{content.aside}</span>
            <ArrowRight className="pr-aside-arrow" />
          </a>
        </div>
      </div>

      <div className="pr-wrap pr-wrap-bleed">
        <ul className="pr-track" ref={trackRef} aria-label={content.title}>
          {content.items.map((item, i) => {
            if (item.showcase) {
              return (
                <li className="pr-slide pr-slide-wide" key={item.id}>
                  <ShowcaseCard item={item} a11y={a11y} />
                </li>
              );
            }
            const clickable = !!item.vitrine;
            const open = () => setOpenItem(item.vitrine);
            return (
              <li className="pr-slide" key={item.id}>
                <article
                  className={`pr-work${item.flagship ? " pr-work-flagship" : ""}${item.light ? " pr-work-light" : ""}${clickable ? " pr-work-clickable" : ""}${item.url ? " pr-work-linked" : ""}`}
                  {...(clickable
                    ? {
                        role: "button",
                        tabIndex: 0,
                        onClick: open,
                        onKeyDown: (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            open();
                          }
                        },
                      }
                    : {})}
                >
                  <WorkMedia item={item} priority={i < 3} sizes="(max-width: 759px) 86vw, (max-width: 1023px) 46vw, 800px" />
                  <div className="pr-work-body">
                    <h3 className="pr-work-title">
                      {item.url ? (
                        <a className="pr-work-stretch" href={item.url} target="_blank" rel="noopener noreferrer">
                          {item.name}
                          <span className="pr-sr">{a11y.newTab}</span>
                        </a>
                      ) : (
                        item.name
                      )}
                    </h3>
                    <p className="pr-work-sub">
                      {item.sub}
                      {clickable && <ArrowUpRight className="pr-work-arrow" />}
                    </p>
                    {item.url && item.cta && (
                      <span className="pr-work-cta" aria-hidden="true">
                        {item.cta} <ArrowUpRight className="pr-btn-icon" />
                      </span>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="pr-wrap">
        <CarouselNav pages={pages} page={page} goTo={goTo} a11y={a11y} />
      </div>
      {openItem && <VitrineModal item={openItem} closeLabel={content.closeLabel} onClose={() => setOpenItem(null)} />}
    </section>
  );
}
