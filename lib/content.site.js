import { contact as contactFr, vitrinesSection as vitrinesFr, footer as footerFr } from "@/lib/content.fr";
import { pricing, pricingPath } from "@/lib/content.pricing";
import { waLink } from "@/lib/site";
import { contact as contactHe, vitrinesSection as vitrinesHe, footer as footerHe } from "@/lib/content.he";

export const homePath = { fr: "/fr", he: "/" };
export const legalPath = (lang, slug) => (lang === "fr" ? `/fr/legal/${slug}` : `/legal/${slug}`);

// Même page juridique dans l'autre langue (les slugs existants du site sont conservés).
const LEGAL_PAIRS = [
  { key: "mentions", fr: "mentions", he: "tnaim" },
  { key: "confidentialite", fr: "confidentialite", he: "pratiut" },
  { key: "abonnement", fr: "abonnement", he: "manuy" },
  { key: "accessibilite", fr: "accessibilite", he: "hangasha" },
];
export const LEGAL_SLUGS = {
  fr: LEGAL_PAIRS.map((p) => p.fr),
  he: LEGAL_PAIRS.map((p) => p.he),
};
export function otherLangSlug(lang, slug) {
  const pair = LEGAL_PAIRS.find((p) => p[lang] === slug);
  return pair ? pair[lang === "fr" ? "he" : "fr"] : null;
}

function legalLinks(lang, footer) {
  return LEGAL_PAIRS.map((p) => ({
    key: p.key,
    slug: p[lang],
    label: footer.legal[p.key].label,
    href: legalPath(lang, p[lang]),
  }));
}

const vitrineById = (section) => Object.fromEntries(section.items.map((item) => [item.id, item]));
const vFr = vitrineById(vitrinesFr);
const vHe = vitrineById(vitrinesHe);

const HANOUKA_IMAGE = "/images/refonte/hanouka-party.webp";
const HANOUKA_URL = "https://hanouka-party.vercel.app";
const INVITATION_IMAGE = "/images/refonte/invitation-barmitsva.webp";
const HAPPY_JUMPS_URL = "https://happy-jumps.co.il";

// Vraies captures du site Happy Jumps (accueil, catalogue, sélection des dates, version ordinateur).
const happyJumpsDevices = (alts) => ({
  laptop: { src: "/images/refonte/happy-jumps-desktop.webp", width: 1280, height: 800, alt: alts.laptop },
  home: { src: "/images/refonte/happy-jumps-home.webp", width: 560, height: 1212, alt: alts.home },
  products: { src: "/images/refonte/happy-jumps-products.webp", width: 560, height: 1212, alt: alts.products },
  dates: { src: "/images/refonte/happy-jumps-dates.webp", width: 560, height: 1212, alt: alts.dates },
});

function works(v, labels, flagship, happy, invitation) {
  const concept = (id) => ({ ...labels[id], id, image: v[id].image, alt: v[id].alt, vitrine: v[id] });
  return [
    { ...happy, id: "happy-jumps", showcase: true, url: HAPPY_JUMPS_URL },
    { ...flagship, id: "hanouka-party", image: HANOUKA_IMAGE, flagship: true, url: HANOUKA_URL },
    { ...invitation, id: "invitation-bar-mitsva", image: INVITATION_IMAGE, light: true, url: waLink(invitation.message) },
    concept("sneakers"),
    concept("bijoux"),
    concept("parfum"),
    concept("cafe"),
    concept("restaurant"),
    concept("mode"),
    concept("judaica"),
  ];
}

const content = {
  fr: {
    dir: "ltr",
    langLabel: "FR",
    languages: [
      { code: "fr", label: "Français" },
      { code: "he", label: "עברית" },
    ],
    a11y: {
      menu: "Ouvrir le menu",
      close: "Fermer le menu",
      language: "Choisir la langue",
      nav: "Navigation principale",
      prev: "Précédent",
      next: "Suivant",
      page: "Aller à la diapositive",
      home: "Mazaly Digital — accueil",
      legal: "Informations légales",
      whatsapp: "Échanger sur WhatsApp",
      newTab: "(s'ouvre dans un nouvel onglet)",
    },
    nav: [
      { id: "accueil", label: "Accueil" },
      { id: "univers", label: "Services" },
      { id: "creations", label: "Créations" },
      { id: "approche", label: "Approche" },
      { id: "tarifs", label: pricing.fr.navLabel, href: pricingPath.fr },
      { id: "contact", label: "Contact" },
    ],
    hero: {
      eyebrow: "Studio créatif digital",
      titleStart: "Vos idées prennent",
      titleAccent: "vie.",
      lead: "Sites web, identité visuelle, créations originales et expériences interactives qui marquent les esprits.",
      ctaPrimary: "Parlons de votre projet",
      ctaPrimaryMessage: "Bonjour, je voudrais échanger sur mon projet avec Mazaly Digital.",
      ctaSecondary: "Nos créations",
    },
    ticker: ["Sites web", "Boutiques en ligne", "Identité visuelle", "Design graphique", "Jeux de cartes personnalisés", "Cadeaux créatifs", "Quiz et concours", "Campagnes interactives", "Vidéos pour réseaux sociaux", "Marketing digital"],
    universes: {
      title: "Nos univers créatifs",
      aside: "Des solutions sur mesure pour vos projets",
      cta: "Parlons de votre projet",
      items: [
        { id: "digital", title: "Digital", text: "Sites web, boutiques en ligne et solutions digitales.", image: "/images/refonte/univers-digital.webp", w: 1000, h: 624 },
        { id: "creation", title: "Création", text: "Identité visuelle, design graphique, jeux de cartes personnalisés et cadeaux créatifs.", image: "/images/refonte/univers-creation.webp", w: 1000, h: 655 },
        { id: "experiences", title: "Expériences", text: "Quiz, concours, campagnes interactives et projets originaux comme Hanouka Party.", image: "/images/refonte/univers-experiences.webp", w: 1000, h: 576 },
        { id: "video", title: "Vidéo & Réseaux sociaux", text: "Vidéos pour réseaux sociaux et marketing digital, avec nos experts partenaires.", image: "/images/refonte/univers-video.webp", w: 1000, h: 640, message: "Bonjour, je voudrais en savoir plus sur vos vidéos pour les réseaux sociaux et le marketing digital." },
      ],
    },
    creations: {
      title: "Nos créations",
      aside: "Concepts créatifs et projets réalisés",
      closeLabel: vitrinesFr.closeLabel,
      items: works(
        vFr,
        {
          sneakers: { category: "E-commerce", name: "Sneaker Concept", sub: "Concept · Boutique en ligne et univers de marque" },
          bijoux: { category: "Bijouterie", name: "Collection Bijoux", sub: "Concept · Site premium et identité visuelle" },
          parfum: { category: "Cosmétique", name: "Parfum Concept", sub: "Concept · Lancement produit immersif" },
          cafe: { category: "Café", name: "Café Concept", sub: "Concept · Ambiance de marque et commande" },
          restaurant: { category: "Restauration", name: "Restaurant Concept", sub: "Concept · Carte digitale et commande WhatsApp" },
          mode: { category: "Mode", name: "Collection Mode", sub: "Concept · Défilé digital et lookbook" },
          judaica: { category: "Judaïca", name: "Judaïca Concept", sub: "Concept · Présentation contemporaine en 3D" },
        },
        {
          category: "Projet phare",
          name: "Hanouka Party",
          cta: "Voir le site",
          sub: "Une expérience familiale interactive créée par Mazaly Digital",
          alt: "Toupie, pièces en chocolat et chandelier de Hanouka devant un téléphone",
        },
        {
          category: "Site e-commerce & réservation",
          name: "Happy Jumps",
          desc: "Une plateforme digitale dédiée aux événements, avec catalogue interactif, sélection des dates de location, panier et parcours de commande simplifié.",
          cta: "Voir le site",
          devices: happyJumpsDevices({
            laptop: "Page d'accueil du site Happy Jumps sur ordinateur",
            home: "Page d'accueil du site Happy Jumps sur smartphone",
            products: "Catalogue de produits du site Happy Jumps sur smartphone",
            dates: "Sélection des dates de location sur le site Happy Jumps",
          }),
        },
        {
          category: "Invitation digitale",
          name: "Invitation Bar Mitsva",
          sub: "Enveloppe animée, version FR / עברית et confirmation de présence en ligne",
          cta: "Je veux la même",
          message: "Bonjour Mazaly Digital, j'ai vu l'exemple d'invitation digitale de Bar Mitsva sur votre site et je souhaiterais une invitation comme celle-ci.",
          alt: "Carte d'invitation de Bar Mitsva réalisée par Mazaly Digital, noms et adresse floutés",
        }
      ),
    },
    approach: {
      eyebrow: "Notre approche",
      statement: ["Une idée.", "Une création."],
      statementLast: "Un",
      statementAccent: "résultat.",
      steps: [
        { id: "imagine", title: "1. On imagine", text: "On écoute vos besoins et on construit le bon concept." },
        { id: "cree", title: "2. On crée", text: "On donne vie à votre projet avec créativité et précision." },
        { id: "grandir", title: "3. On fait grandir", text: "On vous accompagne vers des résultats concrets." },
      ],
    },
    contact: {
      ...contactFr,
      titleLine1: "Et si on créait quelque chose",
      titleLine2: "d'exceptionnel ensemble ?",
      lead: "Une idée, un projet ou simplement une envie ? Discutons-en ensemble et explorons les possibilités.",
    },
    legalShell: {
      eyebrow: "Informations légales",
      back: "Retour à l'accueil",
      updated: "Dernière mise à jour : novembre 2026",
      others: "Autres informations légales",
    },
    footer: { ...footerFr, links: legalLinks("fr", footerFr) },
  },
  he: {
    dir: "rtl",
    langLabel: "HE",
    languages: [
      { code: "fr", label: "Français" },
      { code: "he", label: "עברית" },
    ],
    a11y: {
      menu: "פתיחת התפריט",
      close: "סגירת התפריט",
      language: "בחירת שפה",
      nav: "ניווט ראשי",
      prev: "הקודם",
      next: "הבא",
      page: "מעבר לשקופית",
      home: "Mazaly Digital — דף הבית",
      legal: "מידע משפטי",
      whatsapp: "לשוחח בוואטסאפ",
      newTab: "(נפתח בלשונית חדשה)",
    },
    nav: [
      { id: "accueil", label: "בית" },
      { id: "univers", label: "שירותים" },
      { id: "creations", label: "יצירות" },
      { id: "approche", label: "הגישה שלנו" },
      { id: "tarifs", label: pricing.he.navLabel, href: pricingPath.he },
      { id: "contact", label: "צור קשר" },
    ],
    hero: {
      eyebrow: "סטודיו דיגיטל יצירתי",
      titleStart: "הרעיונות שלכם מקבלים",
      titleAccent: "חיים.",
      lead: "אתרים, זהות מותגית, יצירות מקוריות וחוויות אינטראקטיביות שמשאירות רושם.",
      ctaPrimary: "בואו נדבר על הפרויקט שלכם",
      ctaPrimaryMessage: "היי, אני רוצה לדבר על הפרויקט שלי עם Mazaly Digital.",
      ctaSecondary: "היצירות שלנו",
    },
    ticker: ["אתרים", "חנויות אונליין", "זהות מותגית", "עיצוב גרפי", "חפיסות קלפים בהתאמה אישית", "מתנות יצירתיות", "קוויזים ותחרויות", "קמפיינים אינטראקטיביים", "סרטונים לרשתות חברתיות", "שיווק דיגיטלי"],
    universes: {
      title: "העולמות היצירתיים שלנו",
      aside: "פתרונות בהתאמה אישית לפרויקטים שלכם",
      cta: "בואו נדבר על הפרויקט שלכם",
      items: [
        { id: "digital", title: "דיגיטל", text: "אתרים, חנויות אונליין ופתרונות דיגיטליים.", image: "/images/refonte/univers-digital.webp", w: 1000, h: 624 },
        { id: "creation", title: "יצירה", text: "זהות מותגית, עיצוב גרפי, חפיסות קלפים בהתאמה אישית ומתנות יצירתיות.", image: "/images/refonte/univers-creation.webp", w: 1000, h: 655 },
        { id: "experiences", title: "חוויות", text: "קוויזים, תחרויות, קמפיינים אינטראקטיביים ופרויקטים מקוריים כמו Hanouka Party.", image: "/images/refonte/univers-experiences.webp", w: 1000, h: 576 },
        { id: "video", title: "וידאו ורשתות חברתיות", text: "סרטונים לרשתות חברתיות ושיווק דיגיטלי, עם המומחים השותפים שלנו.", image: "/images/refonte/univers-video.webp", w: 1000, h: 640, message: "שלום, אשמח לשמוע עוד על סרטונים לרשתות חברתיות ושיווק דיגיטלי." },
      ],
    },
    creations: {
      title: "היצירות שלנו",
      aside: "קונספטים יצירתיים ופרויקטים שבוצעו",
      closeLabel: vitrinesHe.closeLabel,
      items: works(
        vHe,
        {
          sneakers: { category: "איקומרס", name: "קונספט סניקרס", sub: "קונספט · חנות אונליין ועולם מותג" },
          bijoux: { category: "תכשיטים", name: "קולקציית תכשיטים", sub: "קונספט · אתר פרימיום וזהות מותגית" },
          parfum: { category: "קוסמטיקה", name: "קונספט בושם", sub: "קונספט · השקת מוצר סוחפת" },
          cafe: { category: "בית קפה", name: "קונספט קפה", sub: "קונספט · אווירת מותג והזמנות" },
          restaurant: { category: "מסעדנות", name: "קונספט מסעדה", sub: "קונספט · תפריט דיגיטלי והזמנה בוואטסאפ" },
          mode: { category: "אופנה", name: "קולקציית אופנה", sub: "קונספט · תצוגת אופנה דיגיטלית" },
          judaica: { category: "יודאיקה", name: "קונספט יודאיקה", sub: "קונספט · הצגה עכשווית בתלת-ממד" },
        },
        {
          category: "פרויקט דגל",
          name: "Hanouka Party",
          cta: "לצפייה באתר",
          sub: "חוויה משפחתית אינטראקטיבית שנוצרה על ידי Mazaly Digital",
          alt: "סביבון, מטבעות שוקולד וחנוכייה מול טלפון",
        },
        {
          category: "אתר מסחר והזמנות",
          name: "Happy Jumps",
          desc: "פלטפורמה דיגיטלית לאירועים, עם קטלוג אינטראקטיבי, בחירת תאריכי השכרה, עגלת קניות ותהליך הזמנה פשוט.",
          cta: "לצפייה באתר",
          devices: happyJumpsDevices({
            laptop: "דף הבית של אתר Happy Jumps במחשב",
            home: "דף הבית של אתר Happy Jumps בסמארטפון",
            products: "קטלוג המוצרים של אתר Happy Jumps בסמארטפון",
            dates: "בחירת תאריכי השכרה באתר Happy Jumps",
          }),
        },
        {
          category: "הזמנה דיגיטלית",
          name: "הזמנה לבר מצווה",
          sub: "מעטפה מונפשת, עברית וצרפתית ואישור הגעה אונליין",
          cta: "אני רוצה כזו",
          message: "שלום Mazaly Digital, ראיתי באתר את ההזמנה הדיגיטלית לבר מצווה ואשמח לקבל הזמנה כזו.",
          alt: "הזמנה לבר מצווה שעוצבה על ידי Mazaly Digital, השמות והכתובת מטושטשים",
        }
      ),
    },
    approach: {
      eyebrow: "הגישה שלנו",
      statement: ["רעיון.", "יצירה."],
      statementLast: "",
      statementAccent: "תוצאה.",
      steps: [
        { id: "imagine", title: "1. אנחנו מדמיינים", text: "מקשיבים לצרכים שלכם ובונים את הקונספט הנכון." },
        { id: "cree", title: "2. אנחנו יוצרים", text: "מעניקים חיים לפרויקט שלכם ביצירתיות ובדיוק." },
        { id: "grandir", title: "3. אנחנו מצמיחים", text: "מלווים אתכם לעבר תוצאות מוחשיות." },
      ],
    },
    contact: {
      ...contactHe,
      titleLine1: "מה דעתכם שניצור",
      titleLine2: "משהו יוצא דופן, יחד?",
      lead: "יש לכם רעיון, פרויקט או סתם חשק ליצור? בואו נדבר על זה ונבדוק יחד מה אפשר לעשות.",
    },
    legalShell: {
      eyebrow: "מידע משפטי",
      back: "חזרה לדף הבית",
      updated: "עודכן לאחרונה: נובמבר 2026",
      others: "מידע משפטי נוסף",
    },
    footer: { ...footerHe, links: legalLinks("he", footerHe) },
  },
};

export const siteContent = content;

// Sous-ensemble sérialisé vers le shell (en-tête, pied de page, WhatsApp).
export function shellContent(lang) {
  const t = content[lang];
  return {
    dir: t.dir,
    langLabel: t.langLabel,
    languages: t.languages,
    a11y: t.a11y,
    nav: t.nav,
    ctaLabel: t.hero.ctaPrimary,
    whatsappMessage: t.hero.ctaPrimaryMessage,
    links: t.footer.links,
    pricingLink: { label: pricing[lang].navLabel, href: pricingPath[lang] },
  };
}
