"use client";

import { useState } from "react";
import { whatsappDisplay, whatsappHref } from "@/lib/site";
import { track } from "@/lib/analytics";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function looksLikeEmail(value) {
  return value.includes("@");
}

export default function ContactForm({ content, lang = "fr", page = "/fr" }) {
  const f = content.form;
  const [values, setValues] = useState({ firstName: "", contact: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  function setField(field) {
    return (e) => setValues((v) => ({ ...v, [field]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!values.firstName.trim()) next.firstName = f.requiredFirstName;
    const contact = values.contact.trim();
    if (!contact) next.contact = f.requiredContact;
    else if (looksLikeEmail(contact) && !EMAIL_RE.test(contact)) next.contact = f.requiredContact;
    return next;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (honeypot.trim()) {
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, lang, page, website: honeypot }),
      });
      if (!res.ok) throw new Error("bad_status");
      setStatus("success");
      track("contact_submit", { lang, page });
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="mz-form-done mz-reveal">
        <span className="mz-form-done-icon">✓</span>
        <p>{f.success}</p>
      </div>
    );
  }

  return (
    <form className="mz-contact-form mz-reveal" onSubmit={onSubmit} noValidate>
      <h3 className="mz-contact-form-title">{f.title}</h3>

      <input
        type="text"
        name="website"
        className="mz-hp-field"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
      />

      <div className="mz-form-row">
        <div className="mz-form-field">
          <label className="mz-form-label" htmlFor="ct-firstname">{f.firstNameLabel}</label>
          <input
            className="mz-form-input"
            id="ct-firstname"
            value={values.firstName}
            onChange={setField("firstName")}
            placeholder={f.firstNamePh}
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? "ct-firstname-err" : undefined}
          />
          {errors.firstName && <p className="mz-form-error" id="ct-firstname-err">{errors.firstName}</p>}
        </div>
        <div className="mz-form-field">
          <label className="mz-form-label" htmlFor="ct-contact">{f.contactLabel}</label>
          <input
            className="mz-form-input"
            id="ct-contact"
            value={values.contact}
            onChange={setField("contact")}
            placeholder={f.contactPh}
            aria-invalid={!!errors.contact}
            aria-describedby={errors.contact ? "ct-contact-err" : undefined}
          />
          {errors.contact && <p className="mz-form-error" id="ct-contact-err">{errors.contact}</p>}
        </div>
      </div>

      <div className="mz-form-field">
        <label className="mz-form-label" htmlFor="ct-message">{f.messageLabel}</label>
        <textarea
          className="mz-form-input mz-form-textarea"
          id="ct-message"
          rows={3}
          value={values.message}
          onChange={setField("message")}
          placeholder={f.messagePh}
        />
      </div>

      {status === "error" && (
        <p className="mz-form-error">{f.error} <a href={whatsappHref} target="_blank" rel="noopener">{whatsappDisplay}</a></p>
      )}

      <button type="submit" className="mz-cta mz-form-submit" disabled={status === "sending"}>
        {status === "sending" ? f.sending : f.submit}
      </button>
    </form>
  );
}
