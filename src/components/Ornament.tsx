import { cn } from "../utils/cn";

/** فاصل ذهبي أنيق: خطان ومعين في المنتصف. */
export function Ornament({ className, grow = false, delay = 0 }: { className?: string; grow?: boolean; delay?: number }) {
  return (
    <div
      aria-hidden
      className={cn("flex items-center justify-center gap-3 text-gold", grow && "line-grow", className)}
      style={{ ["--d" as string]: `${delay}s` }}
    >
      <span className="h-px w-16 bg-gradient-to-l from-gold to-transparent sm:w-28" />
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
        <path d="M7 0l7 7-7 7-7-7z" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-r from-gold to-transparent sm:w-28" />
    </div>
  );
}
