import Image from "next/image";
import { Check } from "lucide-react";
import type { Flagship } from "@/lib/content";
import { Reveal } from "./reveal";
import { LuxeButton, Pill } from "./ui";

export function FlagshipSection({ flagship }: { flagship: Flagship }) {
  return (
    <section className="relative bg-togt-cream pb-24 pt-4 sm:pb-32">
      <div className="container-luxe">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-togt-navy shadow-luxe">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
            <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
            <div
              aria-hidden
              className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-togt-blue/30 blur-[90px]"
            />

            <div className="relative z-10 grid items-center gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="p-8 sm:p-12 lg:p-14">
                <Pill tone="dark">{flagship.badge}</Pill>

                <h2 className="display mt-6 text-[clamp(2.3rem,4.3vw,3.8rem)] text-white">
                  {flagship.title}
                </h2>
                <p className="mt-2 font-display text-2xl italic text-togt-orange">{flagship.subtitle}</p>

                <p className="mt-6 max-w-xl text-[0.96rem] leading-relaxed text-white/60">{flagship.description}</p>

                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {flagship.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-[0.84rem] font-medium text-white/75">
                      <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-togt-orange/15 text-togt-orange">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <LuxeButton href={flagship.primaryCta.href} size="lg">
                    {flagship.primaryCta.label}
                  </LuxeButton>
                  <LuxeButton
                    href={flagship.secondaryCta.href}
                    variant="secondary"
                    className="border-white/15 bg-transparent text-white hover:border-white/40 hover:bg-white/5"
                    showArrow={false}
                  >
                    {flagship.secondaryCta.label}
                  </LuxeButton>
                </div>
              </div>

              <div className="relative min-h-[320px] self-stretch lg:min-h-[560px]">
                {flagship.image ? (
                  <Image
                    src={flagship.image}
                    alt={flagship.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-togt-blue to-togt-navy" />
                )}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-togt-navy via-togt-navy/20 to-transparent lg:bg-gradient-to-r" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-togt-navy/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 sm:bottom-8 sm:left-8 sm:right-8">
                  <div className="rounded-2xl border border-white/15 bg-togt-navy/55 px-5 py-4 backdrop-blur-md">
                    <p className="display text-3xl text-white">{flagship.statValue}</p>
                    <p className="mt-1 text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/50">
                      {flagship.statLabel}
                    </p>
                  </div>
                  <a
                    href={flagship.primaryCta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-[0.6rem] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur transition hover:bg-white hover:text-togt-navy sm:inline-flex"
                  >
                    travel.togttrading.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
