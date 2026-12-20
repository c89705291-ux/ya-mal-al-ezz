import { VALUES } from "../data/content";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Message() {
  return (
    <section id="message" className="relative overflow-hidden bg-gradient-to-b from-night via-forest to-night py-28 sm:py-40">
      <div className="star-pattern pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-40 start-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-saudi/25 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">
        <div>
          <SectionHeading align="start" eyebrow="رسالة المبادرة" title="لمن يقفون شامخين من أجل الوطن" />

          <Reveal delay={0.1} className="mt-10 space-y-6 font-serif text-xl leading-[2.2] text-ivory/85 sm:text-2xl">
            <p>
              «يا مال العز» مبادرة وفاء وتقدير، تقول لجنود المملكة العربية السعودية ما لا تتسع له الكلمات:
              أنتم فخرنا، وأنتم سورُ هذا الوطن.
            </p>
            <p className="text-ivory/70">
              في كل صباح يبدأ فيه الناس يومهم مطمئنين، رجالٌ استيقظوا قبلهم. وفي كل ليلة ينام فيها الوطن آمنًا،
              عيونٌ ظلّت ساهرة. لا نكتب هنا عن أسماء ولا أحداث، بل عن معنى: أن يحمل إنسانٌ أمانة وطنه على كتفيه.
            </p>
          </Reveal>

          <Reveal delay={0.2} className="mt-10">
            <blockquote className="border-s-2 border-gold ps-6 font-display text-2xl leading-loose text-gold-light sm:text-3xl">
              الوطن لا يحميه الشعار، بل يحميه الرجال الذين صدقوا ما عاهدوا عليه.
            </blockquote>
          </Reveal>
        </div>

        <ol className="relative space-y-0 border-gold/20 lg:ps-2">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={0.1 * i}>
              <li className="group relative flex gap-6 border-b border-gold/15 py-8 first:pt-0 last:border-0">
                <span className="font-display text-6xl leading-none text-gold/30 transition-colors duration-500 group-hover:text-gold sm:text-7xl">
                  {["١", "٢", "٣", "٤"][i]}
                </span>
                <div>
                  <h3 className="font-display text-3xl text-gold-light">{v.title}</h3>
                  <p className="mt-2 text-base leading-loose text-ivory/70 sm:text-lg">{v.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
