import { useState } from "react";
import { SECTORS } from "../data/content";
import { cn } from "../utils/cn";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";

export function Guardians() {
  const [active, setActive] = useState(0);

  return (
    <section id="guardians" className="relative bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-[96rem] px-4 sm:px-8">
        <SectionHeading
          eyebrow="حماة الديار"
          title="كلٌّ على ثغره.. والوطن في أمان"
          description="خمسة مجالات يتكامل فيها العمل لحماية الوطن وأهله. اضغط على أي مجال لاستعراضه."
        />

        <Reveal delay={0.15} className="mt-14">
          <div
            role="tablist"
            aria-label="مجالات حماية الوطن"
            className="flex h-[44rem] flex-col gap-2 sm:h-[48rem] lg:h-[34rem] lg:flex-row xl:h-[38rem]"
          >
            {SECTORS.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => window.matchMedia("(hover: hover) and (min-width: 1024px)").matches && setActive(i)}
                  className={cn(
                    "group relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl border text-start transition-[flex-grow,border-color] duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)]",
                    on ? "grow-[7] border-gold/60" : "grow-[1] border-white/10 hover:border-gold/30"
                  )}
                >
                  <img
                    src={s.image}
                    alt=""
                    loading="lazy"
                    style={{ objectPosition: s.position }}
                    className={cn(
                      "absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms]",
                      on ? "scale-105 saturate-100" : "scale-110 saturate-50 brightness-75"
                    )}
                  />
                  <div className={cn("absolute inset-0 transition-opacity duration-700", on ? "bg-gradient-to-t from-night via-night/30 to-transparent" : "bg-night/45")} />

                  {/* العنوان في الحالة المطوية */}
                  <div
                    className={cn(
                      "absolute inset-0 flex items-center justify-start gap-3 px-5 transition-opacity duration-500 lg:flex-col lg:justify-end lg:pb-8 lg:px-0",
                      on ? "pointer-events-none opacity-0" : "opacity-100 delay-300"
                    )}
                  >
                    <span className="font-display text-2xl text-gold/80 lg:text-3xl">{["١", "٢", "٣", "٤", "٥"][i]}</span>
                    <span className="font-display text-2xl text-ivory lg:text-3xl lg:[writing-mode:vertical-rl] lg:rotate-180">{s.title}</span>
                  </div>

                  {/* المحتوى في الحالة المفتوحة */}
                  <div
                    className={cn(
                      "absolute bottom-0 start-0 w-full p-6 transition-all duration-700 sm:p-8 lg:w-[min(36rem,52vw)] lg:p-10",
                      on ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-6 opacity-0"
                    )}
                  >
                    <span className="inline-block rounded-full border border-gold/50 bg-night/50 px-4 py-1 text-sm text-gold-light backdrop-blur">
                      {s.tag}
                    </span>
                    <h3 className="mt-3 font-display text-4xl text-ivory sm:text-5xl">{s.title}</h3>
                    <p className="mt-3 text-base leading-[2] text-ivory/85 sm:text-lg">{s.text}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
