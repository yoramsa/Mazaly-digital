const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const timestamps = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  timestamps.push(now);
  hits.set(ip, timestamps);
  if (hits.size > 5000) hits.clear();
  return timestamps.length > MAX_PER_WINDOW;
}

function clean(value, maxLength = 2000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let data;
  try {
    data = await req.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!data || typeof data !== "object") {
    return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const website = clean(data.website, 200);
  if (website) {
    return Response.json({ ok: true });
  }

  const firstName = clean(data.firstName, 200);
  const contact = clean(data.contact, 200);
  const message = clean(data.message, 4000);
  const lang = clean(data.lang, 10);
  const page = clean(data.page, 200);

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmail = contact.includes("@");
  if (!firstName || !contact || (isEmail && !EMAIL_RE.test(contact))) {
    return Response.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }
  const email = isEmail ? contact : "";
  const phone = isEmail ? "" : contact;

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL || "Mazaly Digital <onboarding@resend.dev>";

  const summary = [
    `Prénom: ${firstName}`,
    email && `E-mail: ${email}`,
    phone && `Téléphone: ${phone}`,
    message && `Idée: ${message}`,
    `Langue: ${lang || "-"}`,
    `Page: ${page || "-"}`,
  ]
    .filter(Boolean)
    .join("\n");

  // Le visiteur ne doit voir « envoyé » que si l'e-mail est réellement parti : sinon le formulaire
  // affiche son message d'erreur avec le lien WhatsApp, et la demande reste dans les logs.
  if (!apiKey || !to) {
    console.error("NEW_LEAD (e-mail non configuré : RESEND_API_KEY / LEAD_TO_EMAIL manquant):\n" + summary);
    return Response.json({ ok: false, error: "email_not_configured" }, { status: 503 });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        ...(email ? { reply_to: email } : {}),
        subject: `Nouvelle demande Mazaly Digital : ${firstName}`,
        text: summary,
      }),
    });
    if (!res.ok) {
      console.error("resend_failed", res.status, await res.text(), "\nLEAD:\n" + summary);
      return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
    }
  } catch (err) {
    console.error("resend_error", err, "\nLEAD:\n" + summary);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
