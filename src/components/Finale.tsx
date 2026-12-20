import { img } from "../config";
import { Ornament } from "./Ornament";
import { Reveal } from "./Reveal";

export function Finale() {
  return (
    <section id="finale" aria-label="المشهد الختامي" className="grain relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden text-center">
      <div className="absolute inset-0 -z-20 bg-night">
        <img src={img("finale.jpg")} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night via-night/45 to-night" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(4,13,9,0.75)_80%)]" />

      <div className="mx-auto max-w-5xl px-6 py-32">
        <Reveal>
          <Ornament />
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-10 font-display text-4xl leading-[1.9] text-ivory drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)] sm:text-6xl lg:text-7xl">
            يا مال العز يا حماة الدار..
            <br />
            <span className="text-gold-gradient">لكم في قلوبنا فخرٌ لا ينتهي</span>
          </p>
        </Reveal>

        <Reveal delay={0.5} className="mt-16 flex flex-col items-center">
          {/* التوقيع البصري */}
          <svg viewBox="0 0 320 36" className="h-8 w-72 text-gold" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M0 18h120" opacity=".6" />
            <path d="M200 18h120" opacity=".6" />
            <path d="M160 3l15 15-15 15-15-15z" />
            <path d="M160 10l8 8-8 8-8-8z" fill="currentColor" />
          </svg>
          <p className="mt-4 font-display text-5xl text-gold-gradient sm:text-6xl">يا مال العز</p>
          <p className="mt-2 text-sm tracking-[0.3em] text-ivory/60">مبادرة وفاء وتقدير لجنود الوطن</p>
        </Reveal>

        <Reveal delay={0.7} className="mt-12 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => document.getElementById("home")?.scrollIntoView({ behavior: "smooth" })}
            className="rounded-full border border-gold/50 px-7 py-3 text-ivory transition-colors hover:bg-gold/10"
          >
            العودة إلى البداية ↑
          </button>
          <button
            onClick={() => document.getElementById("share")?.scrollIntoView({ behavior: "smooth" })}
            className="rounded-full bg-gold-gradient px-7 py-3 font-semibold text-night transition-transform hover:-translate-y-0.5"
          >
            شاركنا فخرك
          </button>
        </Reveal>
      </div>
    </section>
  );
}
