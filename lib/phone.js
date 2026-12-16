const RULES = {
  972: /^(5\d{8}|7[2-9]\d{7}|[23489]\d{7})$/,
  33: /^[1-9]\d{8}$/,
};
const MARKS = /[‎‏‪-‮⁦-⁩]/g;

export function normalizePhone(input, lang = "he") {
  const raw = typeof input === "string" ? input.replace(MARKS, "").trim() : "";
  if (!raw || raw.length > 30 || !/^\+?[\d\s().\-/]+$/.test(raw)) return "";
  const international = raw.startsWith("+");
  let digits = raw.replace(/\D/g, "");
  if (!international) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("0")) {
      const national = digits.slice(1);
      if (RULES[972].test(national)) digits = `972${national}`;
      else if (lang === "fr" && RULES[33].test(national)) digits = `33${national}`;
      else return "";
    } else if (/^5\d{8}$/.test(digits)) digits = `972${digits}`;
    else if (!/^(972|33)/.test(digits)) return "";
  }
  const code = ["972", "33"].find((c) => digits.startsWith(c));
  if (code) {
    const national = digits.slice(code.length).replace(/^0/, "");
    return RULES[code].test(national) && !/^(\d)\1+$/.test(national.slice(1)) ? `+${code}${national}` : "";
  }
  return /^[1-9]\d{7,14}$/.test(digits) && !/^(\d)\1+$/.test(digits) ? `+${digits}` : "";
}

export const COMMENT_MAX = 500;

export function cleanComment(input) {
  if (typeof input !== "string") return "";
  return input.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, COMMENT_MAX);
}

export function cleanFirstName(input) {
  const name = typeof input === "string" ? input.normalize("NFC").replace(MARKS, "").replace(/ +/g, " ").trim() : "";
  return /^\p{L}[\p{L}\p{M} .'’׳״"\-]{0,48}[\p{L}\p{M}.'׳]$/u.test(name) ? name : "";
}
