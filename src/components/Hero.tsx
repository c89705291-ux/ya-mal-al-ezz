import { img } from "../config";
import { Ornament } from "./Ornament";

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 47) % 100}%`,
  bottom: `${(i * 23) % 40}%`,
  size: 2 + (i % 3),
  delay: `${(i * 1.3) % 14}s`,
  duration: `${11 + (i % 6) * 2}s`,
}));

export function Hero() {
  const go = () => document.getElementById("message")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="home"
      aria-label="افتتاحية يا مال العز"
      className="grain relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden text-center"
    >
      <div className="absolute inset-0 -z-20 bg-night">
        <img
          src={img("hero.jpg")}
          alt=""
          fetchPriority="high"
          className="h-full w-full animate-kenburns object-cover object-[35%_50%] sm:object-center"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(4,13,9,0.35)_0%,rgba(4,13,9,0.78)_75%)]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-transparent to-night/70" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-saudi/25 via-transparent to-gold/10 mix-blend-soft-light" />

      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute animate-float rounded-full bg-gold-light/80 opacity-0 blur-[0.5px]"
            style={{ left: p.left, bottom: p.bottom, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.duration }}
          />
        ))}
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-28">
        <p className="enter text-sm tracking-[0.25em] text-gold-light/90 sm:text-base" style={{ ["--d" as string]: "0.3s" }}>
          مبادرة وفاء وتقدير لجنود الوطن
        </p>

        <h1
          className="enter mt-6 font-display text-[clamp(4.5rem,17vw,12rem)] leading-[1.25] text-gold-gradient drop-shadow-[0_8px_40px_rgba(200,162,76,0.25)]"
          style={{ ["--d" as string]: "0.7s" }}
        >
          يا مال العز
        </h1>

        <Ornament grow delay={1.5} className="mt-2" />

        <p
          className="enter mt-8 max-w-3xl font-serif text-2xl leading-[1.9] text-ivory sm:text-4xl"
          style={{ ["--d" as string]: "1.7s" }}
        >
          عزّ الوطن برجاله.. وفخره بحماته
        </p>

        <div className="enter mt-12 flex flex-col items-center gap-4 sm:flex-row" style={{ ["--d" as string]: "2.2s" }}>
          <button
            onClick={go}
            className="group relative overflow-hidden rounded-full bg-gold-gradient px-10 py-4 text-lg font-semibold text-night shadow-[0_10px_50px_-10px_rgba(200,162,76,0.7)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <span className="relative z-10">اكتشف المبادرة</span>
            <span className="absolute inset-0 -translate-x-full bg-white/30 transition-transform duration-700 group-hover:translate-x-full" />
          </button>
          <button
            onClick={() => document.getElementById("letters")?.scrollIntoView({ behavior: "smooth" })}
            className="rounded-full border border-gold/50 px-8 py-4 text-lg text-ivory transition-colors hover:border-gold-light hover:bg-gold/10"
          >
            اكتب رسالة وفاء
          </button>
        </div>
      </div>

      <button
        onClick={go}
        aria-label="التمرير للأسفل"
        className="enter absolute bottom-7 left-1/2 -translate-x-1/2 text-gold/80"
        style={{ ["--d" as string]: "3s" }}
      >
        <span className="flex h-12 w-7 items-start justify-center rounded-full border border-gold/50 pt-2">
          <span className="h-2 w-1 animate-scroll-hint rounded-full bg-gold" />
        </span>
      </button>
    </section>
  );
}
