import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

/**
 * إعدادات Firebase تُقرأ من متغيرات البيئة وقت البناء (VITE_FIREBASE_*).
 * هذه القيم ليست أسرارًا (تظهر في أي موقع ويب)، والحماية الفعلية تأتي من
 * قواعد Firestore في ملف firestore.rules.
 */
const env = import.meta.env as Record<string, string | undefined>;

const config: FirebaseOptions = {
  apiKey: env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: env.VITE_FIREBASE_APP_ID?.trim(),
};

/** هل أُدخلت إعدادات Firebase؟ إن لم تكن، يعمل الموقع بالحفظ المحلي فقط. */
export const FIREBASE_ENABLED = Boolean(config.apiKey && config.projectId && config.appId);

const app = FIREBASE_ENABLED ? (getApps().length ? getApp() : initializeApp(config)) : null;

export const db: Firestore | null = app ? getFirestore(app) : null;
export const storage: FirebaseStorage | null = app && config.storageBucket ? getStorage(app) : null;
