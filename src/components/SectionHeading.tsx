import { Reveal } from "./Reveal";
import { cn } from "../utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <Reveal className={cn(align === "center" ? "text-center mx-auto" : "text-start", "max-w-3xl", className)}>
      <div className={cn("mb-5 flex items-center gap-3 text-sm tracking-wider text-gold", align === "center" && "justify-center")}>
        <span className="h-px w-10 bg-gold/60" />
        <span>{eyebrow}</span>
        <span className="h-px w-10 bg-gold/60" />
      </div>
      <h2 className="font-display text-4xl leading-[1.5] text-ivory sm:text-5xl lg:text-6xl">{title}</h2>
      {description && (
        <p className="mt-5 text-base leading-loose text-ivory/70 sm:text-lg">{description}</p>
      )}
    </Reveal>
  );
}
