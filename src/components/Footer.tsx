import { NAV_ITEMS } from "../data/content";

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
    </footer>
  );
}
