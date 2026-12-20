# يا مال العز

موقع وطني تفاعلي (React + Vite + Tailwind CSS v4)، يدعم العربية RTL بالكامل ويُبنى إلى ملف `dist/index.html` واحد.

## التشغيل
```bash
npm install
npm run dev      # تطوير
npm run build    # بناء → dist/index.html
```

## بنية الملفات
- `src/App.tsx` — تجميع الأقسام
- `src/components/` — Navbar, Hero, Message, Guardians, Vigil, Letters, Quiz, Share, Gallery, Finale, Footer + عناصر مشتركة
- `src/data/content.ts` — كل النصوص والأسئلة والرسائل ومواد المعرض (للتعديل دون لمس المكوّنات)
- `src/config.ts` — إعدادات الحفظ المركزي والصور المحلية
- `src/assets/` — الصور المحلية (تُضمَّن داخل الملف الناتج)

## الحفظ المركزي (Firebase)
تُحفظ «المشاركات» و«رسائل الوفاء» ومواد «المعرض» (Firestore + Storage) عند ضبط متغيرات `VITE_FIREBASE_*` (انظر `.env.example`).
دون ضبطها تُحفظ على جهاز الزائر فقط ويوضّح الموقع ذلك. خطوات الإعداد والنشر على Cloudflare في `DEPLOY.md`.

## إضافة مواد دائمة للمعرض
- صورة محلية: ضعها في `src/assets` واستوردها في `src/config.ts`، ثم أضف عنصرًا إلى `SEED_GALLERY`.
- مقطع أو صورة من رابط: أضف عنصرًا إلى `SEED_GALLERY` مباشرة.
- الزوار يضيفون مواد بأنفسهم من لوحة «أضف مادة» (ملفات الجهاز لجلسة واحدة، والروابط تُحفظ محليًا).
