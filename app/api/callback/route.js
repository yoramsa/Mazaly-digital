import { createHash } from "node:crypto";
import { formatPrice, plans } from "@/data/plans";
import { pricing } from "@/lib/content.pricing";
import { cleanComment, cleanFirstName, normalizePhone } from "@/lib/phone";

const LANGS = { fr: "français", he: "hébreu", en: "anglais" };
const MIN_FILL_MS = 1200;
const LIMITS = { ip: { max: 6, span: 600_000 }, phone: { max: 4, span: 3_600_000 } };
const hits = new Map();

function limited(kind, value) {
  const { max, span } = LIMITS[kind];
  const key = `${kind}:${value}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < span);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > max;
}

function sameSite(req) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return Boolean(origin) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

function priceLine(plan) {
  const price = (amount) => `${plan.from ? "dès " : ""}${formatPrice(amount)}`;
  return plan.monthly ? pricing.fr.priceLineSub(price(plan.setup), price(plan.monthly)) : pricing.fr.priceLine(price(plan.setup));
}

const fail = (error, status) => Response.json({ ok: false, error }, { status });

async function send(apiKey, key, message) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(9000),
  });
}

export async function POST(req) {
  if (!sameSite(req)) return fail("forbidden", 403);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited("ip", ip)) return fail("rate_limited", 429);

  let data;
  try {
    const body = await req.text();
    if (body.length > 4000) return fail("too_large", 413);
    data = JSON.parse(body);
  } catch {
    return fail("invalid_json", 400);
  }
  if (!data || typeof data !== "object") return fail("invalid_body", 400);
  if (data.website || !(Number(data.elapsed) >= MIN_FILL_MS)) return fail("rejected", 400);

  const lang = Object.hasOwn(LANGS, data.lang) ? data.lang : "he";
  const plan = plans.find((p) => p.id === data.plan);
  const firstName = cleanFirstName(data.firstName);
  const phone = normalizePhone(data.phone, lang);
  const comment = cleanComment(data.comment);
  if ((!plan && data.plan !== "project") || !firstName || !phone) return fail("invalid_fields", 400);
  if (limited("phone", phone)) return fail("rate_limited", 429);

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL || "Mazaly Digital <onboarding@resend.dev>";
  if (!apiKey || !to) {
    console.error("callback_email_not_configured");
    return fail("email_not_configured", 503);
  }

  const planName = plan ? pricing.fr.plans[plan.id].name : "Projet (sans formule)";
  const message = {
    from,
    to,
    subject: `Nouveau prospect Mazaly Digital — ${planName}`,
    text: [`Prénom : ${firstName}`, `Téléphone : ${phone}`, `Formule : ${planName}`, ...(plan ? [priceLine(plan)] : []), `Langue : ${LANGS[lang]}`, ...(comment ? [`\nCommentaire :\n${comment}`] : [])].join("\n"),
  };
  const key = `callback-${createHash("sha256").update(JSON.stringify(message)).digest("hex")}`;

  try {
    let res = await send(apiKey, key, message);
    if (res.status === 409) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      res = await send(apiKey, key, message);
    }
    if (!res.ok) {
      console.error("callback_send_failed", res.status, (await res.text()).slice(0, 300));
      return fail("send_failed", 502);
    }
  } catch (error) {
    console.error("callback_send_error", error?.name);
    return fail("send_failed", 502);
  }
  return Response.json({ ok: true });
}
