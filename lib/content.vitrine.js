const img = (n) => `/images/vitrines/img0${n}.webp`;

const SECTORS = [
  { id: "restaurant", image: img(6) },
  { id: "cafe", image: img(4) },
  { id: "mode", image: img(7) },
  { id: "bijoux", image: img(5) },
  { id: "parfum", image: img(2) },
  { id: "chaussures", image: img(3) },
  { id: "judaica", image: img(8) },
];

const merge = (texts) => SECTORS.map((s) => ({ ...s, ...texts[s.id] }));

export const vitrineLive = {
  fr: {
    title: "Votre nom est déjà en vitrine.",
    lead: "Écrivez-le. Le site entier devient le vôtre.",
    placeholder: "Votre nom ici",
    label: "Nom de votre entreprise",
    sectorLabel: "Ouvrir la vitrine",
    tintLabel: "Votre couleur",
    tints: { violet: "Violet", bleu: "Bleu", vert: "Vert", brique: "Brique", rose: "Rose" },
    tag: "Aperçu, pas votre site final",
    privacy: "Rien n'est envoyé. Le nom reste dans votre navigateur.",
    follow: (name) => `Continuez la visite : ${name} vous suit jusqu'à la facture.`,
    menu: ["Accueil", "Nos produits", "Contact"],
    contactFor: (name) => `d'exceptionnel pour ${name} ?`,
    sectors: merge({
      restaurant: { label: "Restaurant", line: "Ce soir, la table est à vous.", cta: "Réserver" },
      cafe: { label: "Café", line: "Le premier café change la journée.", cta: "Commander" },
      mode: { label: "Mode", line: "La pièce que personne d'autre n'aura.", cta: "Voir la collection" },
      bijoux: { label: "Bijoux", line: "Un éclat pour toute une vie.", cta: "Prendre rendez-vous" },
      parfum: { label: "Parfum", line: "On se souviendra de votre passage.", cta: "Découvrir" },
      chaussures: { label: "Chaussures", line: "Chaque couche compte.", cta: "Choisir ma pointure" },
      judaica: { label: "Judaïca", line: "Des objets faits pour être transmis.", cta: "Voir les pièces" },
    }),
  },
  he: {
    title: "השם שלכם כבר בחלון הראווה.",
    lead: "כתבו אותו, וכל האתר הופך להיות שלכם.",
    placeholder: "השם שלכם כאן",
    label: "שם העסק שלכם",
    sectorLabel: "לפתוח את הוויטרינה",
    tintLabel: "הצבע שלכם",
    tints: { violet: "סגול", bleu: "כחול", vert: "ירוק", brique: "לבנה", rose: "ורוד" },
    tag: "הדמיה, לא האתר הסופי שלכם",
    privacy: "שום דבר לא נשלח. השם נשאר בדפדפן שלכם.",
    follow: (name) => `המשיכו לגלול: ${name} ילווה אתכם עד החשבון.`,
    menu: ["בית", "המוצרים שלנו", "צור קשר"],
    contactFor: (name) => `משהו יוצא דופן בשביל ${name}?`,
    sectors: merge({
      restaurant: { label: "מסעדה", line: "הערב השולחן שלכם.", cta: "להזמנת מקום" },
      cafe: { label: "בית קפה", line: "הקפה הראשון משנה את היום.", cta: "להזמנה" },
      mode: { label: "אופנה", line: "הפריט שלא יהיה לאף אחד אחר.", cta: "לקולקציה" },
      bijoux: { label: "תכשיטים", line: "ברק לכל החיים.", cta: "לקביעת פגישה" },
      parfum: { label: "בושם", line: "יזכרו שהייתם כאן.", cta: "לגלות" },
      chaussures: { label: "נעליים", line: "כל שכבה חשובה.", cta: "לבחירת מידה" },
      judaica: { label: "יודאיקה", line: "חפצים שעוברים מדור לדור.", cta: "לצפייה בפריטים" },
    }),
  },
};
