import { useEffect, useRef, useState } from "react";
import { img } from "../config";
import { VIGIL_STAGES } from "../data/content";
import { cn } from "../utils/cn";

/** مشهد سينمائي تتبدّل نصوصه مع التمرير (sticky scroll-story). */
export function Vigil() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -r.top / total)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const n = VIGIL_STAGES.length;
  const stage = Math.min(n - 1, Math.floor(progress * n));

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + total * ((i + 0.5) / n), behavior: "smooth" });
  };

  return (
    <section id="vigil" ref={ref} aria-label="عيون لا تنام" className="relative h-[360vh] bg-night">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        <img
          src={img("vigil.jpg")}
          alt="وجه جندي في الليل بنظرة يقظة ثابتة"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%] will-change-transform"
          style={{ transform: `scale(${1.04 + progress * 0.14}) translateY(${progress * -2}%)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-night/80 via-transparent to-transparent" />
        <div
          className="absolute inset-0 bg-saudi/30 mix-blend-multiply transition-opacity duration-700"
          style={{ opacity: stage === 0 ? 0.2 : 0.7 }}
        />

        <div className="absolute inset-x-0 bottom-0 mx-auto flex h-[58%] max-w-4xl items-end justify-center px-6 pb-20 text-center sm:pb-24">
          <div className="relative h-full w-full">
            {VIGIL_STAGES.map((s, i) => (
              <div
                key={s.word}
                aria-hidden={i !== stage}
                className={cn(
                  "absolute inset-x-0 bottom-0 transition-all duration-[900ms] ease-out",
                  i === stage ? "translate-y-0 opacity-100 blur-0" : i < stage ? "-translate-y-8 opacity-0 blur-sm" : "translate-y-8 opacity-0 blur-sm"
                )}
              >
                <p className="mb-3 text-sm tracking-[0.3em] text-gold">{s.kicker}</p>
                <h2
                  className={cn(
                    "font-display leading-[1.4] text-gold-gradient",
                    i === 0 ? "text-6xl sm:text-8xl" : "text-5xl sm:text-7xl"
                  )}
                >
                  {s.word}
                </h2>
                <p className="mx-auto mt-5 max-w-2xl font-serif text-xl leading-[2] text-ivory/90 sm:text-3xl">{s.line}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute end-4 top-1/2 flex -translate-y-1/2 flex-col gap-3 sm:end-8" role="tablist" aria-label="مراحل المشهد">
          {VIGIL_STAGES.map((s, i) => (
            <button
              key={s.word}
              role="tab"
              aria-selected={i === stage}
              aria-label={s.word}
              onClick={() => jump(i)}
              className="group flex h-6 w-6 items-center justify-center"
            >
              <span
                className={cn(
                  "block rotate-45 border border-gold transition-all duration-500",
                  i === stage ? "h-3 w-3 bg-gold" : "h-2 w-2 bg-transparent group-hover:bg-gold/50"
                )}
              />
            </button>
          ))}
        </div>

        <div className={cn("absolute inset-x-0 top-24 text-center text-xs tracking-[0.3em] text-ivory/50 transition-opacity duration-500", stage === 0 && progress < 0.08 ? "opacity-100" : "opacity-0")}>
          واصل التمرير
        </div>
      </div>
    </section>
  );
}
