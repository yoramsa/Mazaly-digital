import LegalLayout from "@/components/LegalLayout";
import { formatPrice, hourlyRate, plans, startingPrice, vatRatePercent } from "@/data/plans";
import { emailDisplay, whatsappDisplay } from "@/lib/site";

export const metadata = {
  title: "Mazaly Digital | תנאי מנוי",
  alternates: { canonical: "/legal/manuy", languages: { he: "/legal/manuy", fr: "/fr/legal/abonnement" } },
  robots: { index: true, follow: true },
};

const [, business, signature] = plans;

export default function ManuyPage() {
  return (
    <LegalLayout lang="he" homeHref="/" path="/legal/manuy" title="תנאי מנוי" updated="עודכן לאחרונה: דצמבר 2026">
      <h2 className="legal-h2">מבנה התשלום</h2>
      <p className="legal-p">כל פרויקט כולל תשלום הקמה חד-פעמי, החל מ-{formatPrice(startingPrice, "he")} לפני מע״מ ({vatRatePercent}%). ההקמה משולמת 50% בהזמנה ו-50% לפני העלייה לאוויר. מחירי החבילות מופיעים ב<a href="/mehirim">עמוד המחירים</a>; הצעת המחיר שאושרה קובעת את הסכום הסופי.</p>

      <h2 className="legal-h2">חבילת Start: ללא דמי מנוי חודשיים</h2>
      <p className="legal-p">אין מנוי חודשי חובה. האחסון כלול בשנה הראשונה. שם הדומיין בתשלום נוסף. החידוש השנתי של האחסון והדומיין מחויב לפי העלות בפועל. תחזוקה ותמיכה שוטפות אינן כלולות.</p>

      <h2 className="legal-h2">חבילות Business ו-Signature: מנוי</h2>
      <p className="legal-p">המנוי עולה {formatPrice(business.monthly, "he")} לחודש ב-Business והחל מ-{formatPrice(signature.monthly, "he")} לחודש ב-Signature, לפני מע״מ, ומחויב מתחילת השירות. הוא כולל אחסון, תחזוקה, אבטחה, גיבויים ותמיכה, לפי היקף כל חבילה. הוא אינו כולל שינויים או תמיכה ללא הגבלה.</p>

      <h2 className="legal-h2">שינויים ושירותים חיצוניים</h2>
      <p className="legal-p">שינויים נוספים שאנחנו מבצעים עולים {formatPrice(hourlyRate, "he")} לשעה, לפני מע״מ, באישורכם. שם הדומיין ושירותים חיצוניים (סליקה, שליחת SMS, רישיונות) מחויבים בנפרד.</p>

      <h2 className="legal-h2">תקופת התחייבות</h2>
      <p className="legal-p">המנוי ב-Business וב-Signature הוא ללא התחייבות לתקופה וללא עמלת יציאה.</p>

      <h2 className="legal-h2">זמני אספקה</h2>
      <p className="legal-p">זמן האספקה המשוער מצוין בהצעת המחיר של כל פרויקט בנפרד, ומתחיל לאחר שיחת אפיון ואישור בכתב של ההצעה. הזמן בפועל תלוי במסירת חומרים ואישורים מצד הלקוח בזמן.</p>

      <h2 className="legal-h2">בעלות על האתר והמערכת</h2>
      <p className="legal-p">האתר, התוכן והקוד שנבנו עבורכם שייכים לעסק שלכם מרגע התשלום המלא על ההקמה. הבעלות על הקוד אינה תלויה במנוי.</p>

      <h2 className="legal-h2">סיום המנוי</h2>
      <p className="legal-p">אם המנוי מסתיים, האחסון, הגיבויים, האבטחה והעדכונים השוטפים מופסקים. תקבלו את הקבצים והנתונים שלכם ללא תשלום. עזרה בהתקנת האתר באחסון אחר עולה {formatPrice(hourlyRate, "he")} לשעה, לפני מע״מ, לפי הצעה שאושרה.</p>

      <h2 className="legal-h2">יצירת קשר</h2>
      <p className="legal-p">לשאלות על המנוי: וואטסאפ {whatsappDisplay}, אימייל {emailDisplay}.</p>
    </LegalLayout>
  );
}
