import Image from "next/image";
import { ArrowUpRight, Quote } from "lucide-react";
import type { Venture } from "@/lib/content";
import { Reveal } from "./reveal";
import { Icon } from "@/lib/icons";
import { LuxeButton, Pill } from "./ui";

export function GuzoSection({ venture }: { venture: Venture }) {
  return (
    <section className="relative overflow-hidden bg-white py-24 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(255,147,0,0.08),transparent_50%)]" />
      <div className="container-luxe relative z-10 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="order-2 lg:order-1">
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-togt-sand shadow-luxe-sm">
              {venture.image ? (
                <Image
                  src={venture.image}
                  alt={venture.name}
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover transition-transform duration-1000 hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-togt-orange/30 via-togt-sand to-togt-blue/20" />
              )}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-togt-navy/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] text-togt-navy backdrop-blur">
                  {venture.category}
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-togt-orange text-togt-navy">
                  <Icon name={venture.icon} className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="absolute -right-3 -top-5 hidden rounded-2xl border border-togt-navy/8 bg-white px-5 py-4 shadow-luxe-sm sm:block">
              <Quote className="h-4 w-4 text-togt-orange" />
              <p className="mt-1 max-w-[150px] text-[0.72rem] font-semibold leading-snug text-togt-navy">
                “Guzo” means journey — in Amharic, and in everything we do.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="order-1 lg:order-2">
          <Pill>Sister travel brand</Pill>
          <h2 className="display mt-5 text-[clamp(2.2rem,4.2vw,3.6rem)] text-togt-navy">{venture.name}</h2>
          <p className="mt-2 font-display text-xl italic text-togt-blue">{venture.tagline}</p>
          <p className="mt-5 max-w-xl text-[0.96rem] leading-relaxed text-togt-navy/60">{venture.longDescription}</p>

          <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
            {venture.features.map((feature) => (
              <div key={feature} className="flex items-center gap-2.5 rounded-xl border border-togt-navy/8 bg-togt-cream/70 px-3.5 py-3 text-[0.8rem] font-semibold text-togt-navy/80">
                <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" />
                {feature}
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <LuxeButton href={venture.href || `/contact?division=${venture.slug}`} variant="dark">
              {venture.ctaLabel}
            </LuxeButton>
            <a
              href={`/business/${venture.slug}`}
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-togt-navy/55 transition hover:text-togt-blue"
            >
              Learn more <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange transition group-hover:-translate-y-0.5" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
