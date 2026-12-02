"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { isExternal, safeHref } from "@/lib/content";

type ButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "light";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-togt-orange via-[#ffa62b] to-togt-gold text-togt-navy shadow-[0_16px_40px_-16px_rgba(255,147,0,0.75)] hover:shadow-[0_22px_60px_-18px_rgba(255,147,0,0.9)]",
  secondary:
    "border border-togt-navy/15 bg-white/70 text-togt-navy backdrop-blur hover:border-togt-blue/40 hover:bg-white",
  dark: "bg-togt-navy text-white shadow-luxe-sm hover:bg-togt-ink",
  light: "bg-white text-togt-navy shadow-luxe-sm hover:bg-togt-cream",
  ghost: "text-togt-navy hover:text-togt-blue",
};

export function LuxeButton({
  href,
  children,
  variant = "primary",
  className,
  showArrow = true,
  size = "md",
  onClick,
  type = "button",
}: {
  href?: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  showArrow?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const sizeClass =
    size === "lg"
      ? "px-7 py-4 text-[0.95rem]"
      : size === "sm"
        ? "px-4 py-2.5 text-xs"
        : "px-6 py-3.5 text-sm";

  const classes = cn(
    "group/btn inline-flex items-center justify-center gap-2.5 rounded-full font-bold tracking-wide transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    sizeClass,
    VARIANTS[variant],
    className,
  );

  const inner = (
    <>
      <span>{children}</span>
      {showArrow && (
        <span className="grid h-6 w-6 place-items-center rounded-full bg-togt-navy/10 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
        </span>
      )}
    </>
  );

  if (!href) {
    return (
      <button type={type} onClick={onClick} className={classes}>
        {inner}
      </button>
    );
  }

  const target = safeHref(href);
  if (isExternal(target)) {
    return (
      <a href={target} target="_blank" rel="noopener noreferrer" className={classes}>
        {inner}
      </a>
    );
  }
  if (target.startsWith("#") || target.startsWith("tel:") || target.startsWith("mailto:")) {
    return (
      <a href={target} className={classes} onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={target} className={classes} onClick={onClick}>
      {inner}
    </Link>
  );
}

export function Pill({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.22em]",
        tone === "light"
          ? "border-togt-navy/12 bg-white/70 text-togt-navy/70 backdrop-blur"
          : "border-white/15 bg-white/10 text-white/80 backdrop-blur",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "",
        className,
      )}
    >
      {eyebrow && <span className={tone === "light" ? "eyebrow-light" : "eyebrow"}>{eyebrow}</span>}
      <h2
        className={cn(
          "display mt-4 text-balance text-[clamp(2.1rem,4.4vw,3.7rem)]",
          tone === "light" ? "text-white" : "text-togt-navy",
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-5 max-w-xl text-balance text-[0.98rem] leading-relaxed",
            align === "center" ? "mx-auto" : "",
            tone === "light" ? "text-white/65" : "text-togt-navy/60",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/** Counts up when scrolled into view. Non-numeric values render as-is. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const target = Number.parseInt(value, 10);
  const numeric = Number.isFinite(target);
  const width = /^\d+$/.test(value) ? value.length : 0;
  const [display, setDisplay] = useState(numeric && !reduce ? 0 : target || 0);

  useEffect(() => {
    if (!inView || !numeric || reduce) return;
    let frame = 0;
    const start = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, numeric, reduce, target]);

  if (!numeric) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      {width ? String(display).padStart(width, "0") : display}
    </span>
  );
}

/** 3D tilt + cursor spotlight card. */
export function TiltCard({
  children,
  className,
  glow = "rgba(31,103,177,0.16)",
}: {
  children: ReactNode;
  className?: string;
  glow?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rx = useSpring(rxRaw, { stiffness: 180, damping: 18 });
  const ry = useSpring(ryRaw, { stiffness: 180, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const spotlightX = useMotionTemplate`${gx}%`;
  const spotlightY = useMotionTemplate`${gy}%`;
  const spotlightBackground = useMotionTemplate`radial-gradient(320px circle at ${spotlightX} ${spotlightY}, ${glow}, transparent 70%)`;

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    ry.set((px - 0.5) * 9);
    rx.set((0.5 - py) * 9);
    gx.set(px * 100);
    gy.set(py * 100);
  };

  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={cn("group relative [transform-style:preserve-3d]", className)}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: spotlightBackground,
        }}
      />
      {children}
    </motion.div>
  );
}
