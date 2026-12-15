import LegalLayout from "@/components/LegalLayout";
import { commitmentMonths, earlyExitMonths, formatPrice, hourlyRate, launch, plans, startingMonthly, startingPrice, vatRatePercent } from "@/data/plans";
import { emailDisplay, whatsappDisplay } from "@/lib/site";

export const metadata = {
  title: "Mazaly Digital | תנאי מנוי",
  alternates: { canonical: "/legal/manuy", languages: { he: "/legal/manuy", fr: "/fr/legal/abonnement" } },
  robots: { index: true, follow: true },
};

export default function ManuyPage() {
  return (
    <LegalLayout lang="he" homeHref="/" path="/legal/manuy" title="תנאי מנוי" updated="עודכן לאחרונה: דצמבר 2026">
      <h2 className="legal-h2">מבנה התשלום</h2>
      <p className="legal-p">כל פרויקט כולל תשלום הקמה חד-פעמי, ולאחריו מנוי חודשי. ההקמה מתחילה ב-{formatPrice(startingPrice, "he")} והמנוי ב-{formatPrice(startingMonthly, "he")} לחודש, לפני מע״מ ({vatRatePercent}%). מחירי החבילות מופיעים ב<a href="/mehirim">עמוד המחירים</a>; הצעת המחיר שאושרה קובעת את הסכום הסופי.</p>
      <p className="legal-p">ההקמה משולמת 50% בהזמנה ו-50% לפני העלייה לאוויר. המנוי מחויב מדי חודש מתחילת השירות.</p>

      <h2 className="legal-h2">מבצע השקה</h2>
      <p className="legal-p">{launch.spotsTotal} הלקוחות הראשונים של חבילת Business ישלמו {formatPrice(launch.setup, "he")} על ההקמה במקום {formatPrice(plans.find((p) => p.id === launch.planId).setup, "he")}, בתמורה להמלצת וידאו. המבצע כולל עד 5 עמודים וסבב תיקונים אחד.</p>

      <h2 className="legal-h2">שינויים ושירותים חיצוניים</h2>
      <p className="legal-p">שינויים שאנחנו מבצעים אחרי העלייה לאוויר עולים {formatPrice(hourlyRate, "he")} לשעה, לפני מע״מ, באישורכם. שם הדומיין ושירותים חיצוניים (סליקה, שליחת SMS, רישיונות) מחויבים בנפרד.</p>

      <h2 className="legal-h2">תקופת התחייבות</h2>
      <p className="legal-p">המנוי החודשי כולל התחייבות של {commitmentMonths} חודשים מתחילת השירות. סיום מוקדם של ההתחייבות כרוך בעמלת יציאה מוקדמת בשווי {earlyExitMonths} חודשי מנוי.</p>

      <h2 className="legal-h2">זמני אספקה</h2>
      <p className="legal-p">זמן האספקה המשוער מצוין בהצעת המחיר של כל פרויקט בנפרד, ומתחיל לאחר שיחת אפיון ואישור בכתב של ההצעה. הזמן בפועל תלוי במסירת חומרים ואישורים מצד הלקוח בזמן.</p>

      <h2 className="legal-h2">בעלות על האתר והמערכת</h2>
      <p className="legal-p">האתר, התוכן והקוד שנבנו עבורכם שייכים לעסק שלכם מרגע התשלום המלא על ההקמה. המנוי החודשי מכסה אחסון, גיבויים, אבטחה ותמיכה — ואינו תנאי לבעלות על הקוד.</p>

      <h2 className="legal-h2">סיום המנוי</h2>
      <p className="legal-p">אם המנוי מסתיים (בתום ההתחייבות או לאחר תשלום עמלת היציאה), האחסון, הגיבויים, האבטחה והעדכונים השוטפים מופסקים. תקבלו את הקבצים והנתונים שלכם ללא תשלום. עזרה בהתקנת האתר באחסון אחר עולה {formatPrice(hourlyRate, "he")} לשעה, לפני מע״מ, לפי הצעה שאושרה.</p>

      <h2 className="legal-h2">יצירת קשר</h2>
      <p className="legal-p">לשאלות על המנוי: וואטסאפ {whatsappDisplay}, אימייל {emailDisplay}.</p>
    </LegalLayout>
  );
}
