import { cn } from "@/lib/utils";

/**
 * TOGT group wordmark. The mark is drawn in SVG so it stays crisp at any size
 * and inherits the brand palette; admins can replace it with an uploaded logo.
 */
export function Logo({
  text = "TOGT",
  sub = "TRADING PLC",
  src = "",
  className,
  compact = false,
  tone = "dark",
}: {
  text?: string;
  sub?: string;
  src?: string;
  className?: string;
  compact?: boolean;
  tone?: "dark" | "light";
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`${text} logo`}
        className={cn("h-10 w-auto object-contain", className)}
        loading="eager"
      />
    );
  }

  return (
    <span className={cn("group flex items-center gap-3", className)}>
      <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-gradient-to-br from-togt-blue to-togt-blue-deep shadow-luxe-sm ring-1 ring-white/20">
        <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-togt-orange/90 blur-[1px]" />
        <svg viewBox="0 0 40 40" className="relative h-7 w-7 text-white" aria-hidden="true">
          <path d="M8 11h24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20 11v19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M9 29c3.4-4.2 7.1-6.2 11-6.2S27.6 24.8 31 29"
            stroke="#FF9300"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="31" cy="29" r="1.9" fill="#FF9300" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-[1.35rem] font-semibold tracking-[0.08em]",
              tone === "light" ? "text-white" : "text-togt-navy",
            )}
          >
            {text}
          </span>
          <span
            className={cn(
              "mt-1 text-[0.55rem] font-bold uppercase tracking-[0.34em]",
              tone === "light" ? "text-white/60" : "text-togt-navy/50",
            )}
          >
            {sub}
          </span>
        </span>
      )}
    </span>
  );
}
