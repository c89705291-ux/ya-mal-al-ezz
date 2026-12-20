/**
 * إعدادات الموقع.
 *
 * الحفظ المركزي يعمل عبر Firebase (Firestore) عند ضبط متغيرات VITE_FIREBASE_* وقت البناء
 * (انظر .env.example). وإن لم تُضبط، تُحفظ المشاركات على جهاز الزائر فقط ويوضّح الموقع ذلك.
 */
import { FIREBASE_ENABLED } from "./lib/firebase";
import air from "./assets/air.jpg";
import airdefense from "./assets/airdefense.jpg";
import border from "./assets/border.jpg";
import finale from "./assets/finale.jpg";
import hero from "./assets/hero.jpg";
import land from "./assets/land.jpg";
import navy from "./assets/navy.jpg";
import vigil from "./assets/vigil.jpg";

export const REMOTE_SAVE_ENABLED: boolean = FIREBASE_ENABLED;

/**
 * الصور المحلية مضمَّنة داخل ملف الموقع الناتج، فيعمل دون الحاجة لمجلد صور منفصل.
 * لإضافة صورة جديدة: ضعها في src/assets واستوردها هنا.
 */
const LOCAL_IMAGES: Record<string, string> = {
  "air.jpg": air,
  "airdefense.jpg": airdefense,
  "border.jpg": border,
  "finale.jpg": finale,
  "hero.jpg": hero,
  "land.jpg": land,
  "navy.jpg": navy,
  "vigil.jpg": vigil,
};

export const img = (name: string) => LOCAL_IMAGES[name] ?? name;
