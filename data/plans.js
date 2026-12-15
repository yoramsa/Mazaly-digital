export const currency = "₪";
export const vatRatePercent = 18;
export const commitmentMonths = 12;
export const earlyExitMonths = 3;
export const hourlyRate = 250;

export const plans = [
  { id: "start", setup: 2490, monthly: 149 },
  { id: "business", setup: 4990, monthly: 249, featured: true },
  { id: "signature", setup: 7990, monthly: 349, from: true },
];

export const startingPrice = plans[0].setup;
export const startingMonthly = plans[0].monthly;

export const exactWithVat = (amount) => Math.round(amount * (100 + vatRatePercent)) / 100;
export const firstYear = (setup, monthly) => setup + monthly * 12;

export function formatPrice(amount, lang = "fr") {
  const commas = lang !== "fr";
  const [whole, cents] = (Number.isInteger(amount) ? String(amount) : amount.toFixed(2)).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, commas ? "," : "\u00a0");
  const decimals = cents ? `${commas ? "." : ","}${cents}` : "";
  return lang === "en" ? `${currency}${grouped}${decimals}` : `${grouped}${decimals}\u00a0${currency}`;
}
