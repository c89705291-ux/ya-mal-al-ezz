# ربط Firebase والنشر على Cloudflare

## ١) إعداد Firebase (مرة واحدة)
1. من [console.firebase.google.com](https://console.firebase.google.com) أنشئ مشروعًا.
2. **Build → Firestore Database → Create database** (اختر وضع الإنتاج، وموقعًا قريبًا).
   ثم **Build → Storage → Get started** لرفع صور المعرض (يتطلب Firebase حاليًا ترقية المشروع إلى خطة Blaze للدفع حسب الاستخدام، وله حصة مجانية).
3. **Project settings → Your apps → إضافة تطبيق ويب (</>)** وانسخ قيم `firebaseConfig`.
4. **Firestore → Rules**: الصق محتوى `firestore.rules` ثم **Publish**. وكذلك **Storage → Rules** بمحتوى `storage.rules`.
   (أو من الطرفية: `npx firebase-tools login` ثم `npx firebase-tools use <project-id>` ثم `npm run deploy:rules`)
5. في **Google Cloud Console → APIs & Services → Credentials** قيّد مفتاح الـ API بنطاق موقعك (HTTP referrers)، مثل `https://your-site.workers.dev/*` ونطاقك الخاص.

## ٢) التشغيل محليًا
```bash
cp .env.example .env     # ثم عبّئ القيم الستة
npm install              # مهم: يحدّث package-lock.json بحزمة firebase
npm run dev
```
عند تعبئة `.env` تتحول عبارة «حالة الحفظ» في الموقع إلى «الحفظ المركزي مُفعّل».

## ٣) النشر على Cloudflare
### الطريقة أ — ربط مستودع GitHub (الأفضل)
1. ارفع المشروع إلى GitHub (ملف `.env` مستثنى تلقائيًا عبر `.gitignore`).
2. **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**.
3. إعدادات البناء: Build command = `npm run build` ، Deploy command = `npx wrangler deploy`.
4. من **Settings → Variables and Secrets → Build variables** أضف المتغيرات الستة `VITE_FIREBASE_*` بنفس أسمائها (تُقرأ وقت البناء، لذا عند تغييرها أعد البناء).
5. كل `git push` ينشر نسخة جديدة تلقائيًا.

### الطريقة ب — رفع مباشر من جهازك
```bash
npx wrangler login
npm run deploy           # يبني ثم ينشر
```
(تأكد أن `.env` معبّأ قبل الأمر لأن القيم تُدمج وقت البناء.)

## ٤) إدارة الرسائل والمشاركات
- **shares**: تصلك من الزوار ولا تظهر للعامة. اقرأها من Firebase Console.
- **letters**: تُحفظ بـ `approved: false`. افتح المستند وغيّر `approved` إلى `true` لتظهر على الجدار.
- **gallery**: الملفات تُرفع إلى Storage وتُسجّل بـ `approved: false`. غيّر `approved` إلى `true` لتظهر للجميع، واحذف المستند والملف إن كانت مخالفة.
- روابط Storage عامة لمن يعرف الرابط، لكنها لا تُعرض في الموقع قبل الاعتماد.
