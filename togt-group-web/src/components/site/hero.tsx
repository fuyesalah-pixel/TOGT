"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import type { Hero as HeroContent, Metric } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Icon } from "@/lib/icons";
import { CountUp, LuxeButton } from "./ui";

const ORBIT_CHIPS = [
  { label: "Travel & Tourism", icon: "plane", className: "left-0 top-[16%]", delay: "0s" },
  { label: "Import & Export", icon: "ship", className: "right-0 top-[26%]", delay: "1.2s" },
  { label: "Textile & Garment", icon: "shirt", className: "left-[3%] bottom-[20%]", delay: "0.6s" },
  { label: "Industry", icon: "building", className: "right-[2%] bottom-[12%]", delay: "1.8s" },
];

function RotatingWords({ words }: { words: string[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce || words.length < 2) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % words.length), 2600);
    return () => window.clearInterval(timer);
  }, [reduce, words.length]);

  if (!words.length) return null;

  return (
    <span className="relative inline-flex h-7 items-center overflow-hidden align-middle">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          initial={reduce ? false : { y: 22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: -22, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 font-semibold text-togt-orange"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero({ hero, metrics }: { hero: HeroContent; metrics: Metric[] }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });

  const onMove = (event: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set(((event.clientX - rect.left) / rect.width - 0.5) * 24);
    my.set(((event.clientY - rect.top) / rect.height - 0.5) * 24);
  };

  return (
    <section onMouseMove={onMove} className="noise relative overflow-hidden bg-togt-navy">
      {hero.backgroundImage && (
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${hero.backgroundImage})` }}
        />
      )}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(255,147,0,0.16),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-togt-blue/20 blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-togt-orange/10 blur-[130px]"
      />

      {/* floating particles */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-togt-orange/60"
            style={{
              width: (i % 3) + 3,
              height: (i % 3) + 3,
              left: `${(i * 37 + 11) % 96}%`,
              top: `${(i * 53 + 7) % 90}%`,
              boxShadow: "0 0 14px rgba(255,147,0,0.5)",
            }}
            animate={reduce ? undefined : { y: [0, -22, 0], opacity: [0.15, 0.7, 0.15] }}
            transition={{ duration: 7 + (i % 5), repeat: Infinity, delay: i * 0.45, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="container-luxe relative z-10 flex min-h-[calc(100svh-74px)] flex-col justify-center pb-10 pt-16 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Copy */}
          <div>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/5 px-4 py-2 backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-togt-orange opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-togt-orange" />
              </span>
              <span className="text-[0.62rem] font-extrabold uppercase tracking-[0.24em] text-white/70">
                {hero.eyebrow}
              </span>
            </motion.div>

            <h1 className="mt-7 text-balance">
              <motion.span
                initial={reduce ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="display block text-[clamp(2.7rem,6.4vw,5.3rem)] text-white"
              >
                {hero.titleTop}
              </motion.span>
              <motion.span
                initial={reduce ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="display mt-1 block bg-gradient-to-r from-togt-orange via-[#ffc25c] to-togt-gold bg-clip-text text-[clamp(2.7rem,6.4vw,5.3rem)] italic text-transparent"
              >
                {hero.titleAccent}
              </motion.span>
            </h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 max-w-xl text-balance text-[0.98rem] leading-relaxed text-white/65"
            >
              {hero.subtitle}
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3 text-sm text-white/45"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white/35">Focused on</span>
              <RotatingWords words={hero.rotating} />
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <LuxeButton href={hero.primaryCta.href} size="lg">
                {hero.primaryCta.label}
              </LuxeButton>
              <LuxeButton href={hero.secondaryCta.href} variant="secondary" size="lg" showArrow={false} className="border-white/15 bg-white/5 text-white hover:border-white/40 hover:bg-white/10">
                {hero.secondaryCta.label}
              </LuxeButton>
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.7 }}
              className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-white/40"
            >
              {hero.badges.map((badge, index) => (
                <span key={badge} className="inline-flex items-center gap-2">
                  {index > 0 && <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:inline-block" />}
                  <span className="h-1.5 w-1.5 rounded-full bg-togt-orange/70" />
                  {badge}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Orbital group visual */}
          <motion.div
            style={reduce ? undefined : { x: sx, y: sy }}
            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto hidden aspect-square w-full max-w-[430px] lg:block"
          >
            <div className="absolute inset-0 rounded-full border border-white/10" />
            <div className="absolute inset-[9%] rounded-full border border-dashed border-white/12" />
            <div className="absolute inset-[20%] rounded-full border border-white/10" />

            <div aria-hidden className="absolute inset-[6%] animate-spin-slow rounded-full">
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-togt-orange shadow-[0_0_18px_rgba(255,147,0,0.9)]" />
              <span className="absolute bottom-[12%] right-[6%] h-1.5 w-1.5 rounded-full bg-white/70" />
            </div>

            <div className="absolute inset-[27%] grid place-items-center rounded-full border border-white/10 bg-white/[0.04] shadow-[inset_0_0_60px_rgba(255,147,0,0.08)] backdrop-blur-sm">
              <div className="text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-togt-blue to-togt-blue-deep shadow-[0_20px_50px_-20px_rgba(31,103,177,0.9)] ring-1 ring-white/20">
                  <svg viewBox="0 0 40 40" className="h-8 w-8 text-white" aria-hidden>
                    <path d="M8 11h24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M20 11v19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M9 29c3.4-4.2 7.1-6.2 11-6.2S27.6 24.8 31 29" stroke="#FF9300" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  </svg>
                </div>
                <p className="mt-3 text-[0.62rem] font-extrabold uppercase tracking-[0.28em] text-white/50">TOGT Group</p>
                <p className="mt-1 text-[0.58rem] font-medium tracking-wide text-white/30">Addis Ababa</p>
              </div>
            </div>

            {ORBIT_CHIPS.map((chip) => (
              <div
                key={chip.label}
                className={cn(
                  "absolute flex animate-float items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.07] px-3.5 py-2.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md",
                  chip.className,
                )}
                style={{ animationDelay: chip.delay }}
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-togt-orange/15 text-togt-orange">
                  <Icon name={chip.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="text-[0.66rem] font-bold text-white/80">{chip.label}</span>
              </div>
            ))}

            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/12 bg-togt-navy/80 px-4 py-2 text-[0.58rem] font-extrabold uppercase tracking-[0.22em] text-white/55 backdrop-blur">
              One group · Many horizons
            </div>
          </motion.div>
        </div>

        {/* Metrics */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] backdrop-blur-md lg:grid-cols-4"
        >
          {metrics.map((metric) => (
            <div key={metric.label} className="group relative px-6 py-6 transition hover:bg-white/[0.04]">
              <p className="display text-[clamp(1.8rem,3vw,2.6rem)] text-white">
                <CountUp value={metric.value} />
              </p>
              <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/40">
                {metric.label}
              </p>
              <span className="absolute bottom-0 left-6 h-px w-0 bg-togt-orange/70 transition-all duration-500 group-hover:w-10" />
            </div>
          ))}
        </motion.div>

        <div className="mt-8 flex items-center justify-between text-[0.62rem] font-bold uppercase tracking-[0.2em] text-white/25">
          <span className="hidden sm:block">Scroll to explore</span>
          <a href="#group" className="group inline-flex items-center gap-2 transition hover:text-white/60">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 transition group-hover:border-togt-orange">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
          </a>
          <a
            href="https://travel.togttrading.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 transition hover:text-white/60 sm:inline-flex"
          >
            travel.togttrading.com <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </section>
  );
}
