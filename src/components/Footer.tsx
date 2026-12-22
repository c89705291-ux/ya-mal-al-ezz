import { NAV_ITEMS } from "../data/content";
import { AdminBar } from "./AdminBar";

export function Footer() {
  return (
    <footer className="border-t border-gold/20 bg-night px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-start">
        <p className="font-display text-2xl text-gold-gradient">يا مال العز</p>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ivory/60">
          {NAV_ITEMS.map((n) => (
            <li key={n.id}>
              <button onClick={() => document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth" })} className="transition-colors hover:text-gold-light">
                {n.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ivory/40">عزّ الوطن برجاله.. وفخره بحماته</p>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-gold/15 pt-8 text-center">
        <p className="font-display text-2xl text-gold-light sm:text-3xl">مدرسة اسيا بنت مزاحم وبسرة بنت صفوان</p>
        <p className="mt-4 text-lg text-ivory/80">مشرفة النشاط / وفاء علي</p>
        <p className="mt-2 text-lg text-ivory/80">مديرة المدرسة / فاطمة العمري</p>
      </div>
      <AdminBar />
    </footer>
  );
}
