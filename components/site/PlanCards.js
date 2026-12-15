"use client";

import { ArrowUpRight } from "@/components/site/SiteIcons";
import { formatPrice, launch, plans, withVat } from "@/data/plans";
import { pricing } from "@/lib/content.pricing";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";

export default function PlanCards({ lang, vat = false, source }) {
  const t = pricing[lang];
  const price = (amount) => formatPrice(vat ? withVat(amount) : amount, lang);

  return (
    <>
      {launch.spotsLeft > 0 && (
        <aside className="pr-launch">
          <p className="pr-launch-head">
            <strong>{t.launch.label}</strong>
            <span>{t.launch.spots(launch.spotsLeft)}</span>
          </p>
          <div>
            <p className="pr-launch-text">{t.launch.text(price(launch.setup))}</p>
            <p className="pr-launch-terms">{t.launch.terms}</p>
          </div>
        </aside>
      )}
      <ul className="pr-plans">
        {plans.map((plan) => {
          const text = t.plans[plan.id];
          return (
            <li className={`pr-plan${plan.featured ? " pr-plan-featured" : ""}`} key={plan.id}>
              <div className="pr-plan-top">
                <h3 className="pr-plan-name" lang="en">{text.name}</h3>
                {plan.featured && <span className="pr-plan-tag">{t.recommended}</span>}
              </div>
              <p className="pr-plan-desc">{text.desc}</p>
  
              <dl className="pr-plan-prices">
                <div className="pr-plan-setup">
                  <dt>{t.setup}</dt>
                  <dd>
                    {plan.from && <small>{t.from} </small>}
                    {price(plan.setup)}
                  </dd>
                </div>
                <div className="pr-plan-monthly">
                  <dt>{t.bill.steps[2].what}</dt>
                  <dd>
                    {plan.from && <small>{t.from} </small>}
                    {price(plan.monthly)} <small>{t.perMonth}</small>
                  </dd>
                </div>
              </dl>
  
              <ul className="pr-plan-features">
                {text.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
  
              <a
                className={`pr-btn pr-plan-btn${plan.featured ? " pr-plan-btn-light" : " pr-plan-btn-line"}`}
                href={waLink(t.planMessage(text.name, false))}
                target="_blank"
                rel="noopener"
                onClick={() => track("plan_click", { lang, plan: plan.id, source })}
              >
                {t.choose} {text.name} <ArrowUpRight className="pr-btn-icon" />
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
