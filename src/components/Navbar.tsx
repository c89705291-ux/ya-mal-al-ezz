import { useEffect, useState } from "react";
import { NAV_ITEMS, SECTION_IDS } from "../data/content";
import { useActiveSection } from "../hooks/useActiveSection";
import { cn } from "../utils/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // انتظر إغلاق القائمة (إعادة السكرول) ثم انتقل
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), open ? 60 : 0);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled || open ? "bg-night/85 shadow-[0_1px_0_0_rgba(200,162,76,0.2)] backdrop-blur-md" : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-[4.5rem] sm:px-8" aria-label="التنقل الرئيسي">
        <button
          onClick={() => go("home")}
          className="font-display text-2xl text-gold-gradient sm:text-3xl"
          aria-label="يا مال العز — العودة إلى أعلى الصفحة"
        >
          يا مال العز
        </button>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => go(n.id)}
                aria-current={active === n.id ? "true" : undefined}
                className={cn(
                  "relative px-3.5 py-2 text-[0.95rem] transition-colors",
                  active === n.id ? "text-gold-light" : "text-ivory/75 hover:text-ivory"
                )}
              >
                {n.label}
                <span
                  className={cn(
                    "absolute inset-x-3.5 -bottom-0.5 h-px origin-center bg-gold transition-transform duration-500",
                    active === n.id ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
            </li>
          ))}
        </ul>

        <button
          className="relative z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        >
          <span className="relative block h-3.5 w-5">
            <span className={cn("absolute inset-x-0 h-0.5 rounded bg-current transition-all duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
            <span className={cn("absolute inset-x-0 top-1.5 h-0.5 rounded bg-current transition-opacity", open && "opacity-0")} />
            <span className={cn("absolute inset-x-0 h-0.5 rounded bg-current transition-all duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
          </span>
        </button>
      </nav>

      <div
        className={cn(
          "fixed inset-0 -z-10 flex flex-col items-center justify-center gap-1 bg-night/97 pt-16 transition-all duration-500 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        <div className="star-pattern pointer-events-none absolute inset-0" />
        {NAV_ITEMS.map((n, i) => (
          <button
            key={n.id}
            onClick={() => go(n.id)}
            style={{ transitionDelay: open ? `${i * 55}ms` : "0ms" }}
            className={cn(
              "relative py-2.5 font-display text-3xl transition-all duration-500",
              open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
              active === n.id ? "text-gold-light" : "text-ivory/85"
            )}
          >
            {n.label}
          </button>
        ))}
      </div>
    </header>
  );
}
