import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Venture } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Reveal, Stagger, StaggerItem } from "./reveal";
import { SectionHeading, TiltCard } from "./ui";

const ACCENTS: Record<Venture["accent"], { wash: string; icon: string; bar: string; glow: string }> = {
  blue: {
    wash: "from-togt-blue/10 via-white to-white",
    icon: "bg-togt-blue/10 text-togt-blue group-hover:bg-togt-blue",
    bar: "from-togt-blue to-togt-blue-deep",
    glow: "rgba(31,103,177,0.16)",
  },
  orange: {
    wash: "from-togt-orange/12 via-white to-white",
    icon: "bg-togt-orange/15 text-[#b86a00] group-hover:bg-togt-orange",
    bar: "from-togt-orange to-togt-gold",
    glow: "rgba(255,147,0,0.18)",
  },
  gold: {
    wash: "from-togt-gold/14 via-white to-white",
    icon: "bg-togt-gold/20 text-[#9a701d] group-hover:bg-togt-gold",
    bar: "from-togt-gold to-[#b8860b]",
    glow: "rgba(217,164,65,0.18)",
  },
  navy: {
    wash: "from-togt-navy/8 via-white to-white",
    icon: "bg-togt-navy/8 text-togt-navy group-hover:bg-togt-navy",
    bar: "from-togt-navy to-togt-ink",
    glow: "rgba(11,36,54,0.14)",
  },
  green: {
    wash: "from-emerald-700/10 via-white to-white",
    icon: "bg-emerald-700/10 text-emerald-800 group-hover:bg-emerald-700",
    bar: "from-emerald-700 to-emerald-900",
    glow: "rgba(4,120,87,0.15)",
  },
};

export function VenturesGrid({ ventures }: { ventures: Venture[] }) {
  const cards = ventures.filter((venture) => venture.slug !== "travel" && venture.slug !== "guzo-ethiopia");

  return (
    <section id="businesses" className="noise relative overflow-hidden bg-togt-cream py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-togt-blue/10 blur-[120px]"
      />

      <div className="container-luxe relative z-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="The group portfolio"
              title={
                <>
                  Businesses built for
                  <br />
                  <span className="text-gradient-blue">real trade.</span>
                </>
              }
              subtitle="Beyond travel, TOGT Trading PLC is building trading, textile, agricultural and industrial businesses with the same discipline that made our travel arm trusted."
            />
            <Link
              href="/business"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-togt-navy/12 bg-white/70 px-5 py-3 text-sm font-bold text-togt-navy backdrop-blur transition hover:border-togt-blue/40 hover:bg-white"
            >
              All businesses
              <ArrowUpRight className="h-4 w-4 text-togt-orange transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {cards.map((venture, index) => {
            const accent = ACCENTS[venture.accent] ?? ACCENTS.blue;
            const href = venture.href && !venture.external ? venture.href : `/business/${venture.slug}`;
            return (
              <StaggerItem key={venture.slug}>
                <TiltCard glow={accent.glow} className="h-full">
                  <Link
                    href={href}
                    className={cn(
                      "card-hover relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-togt-navy/8 bg-gradient-to-br p-6 shadow-[0_18px_50px_-38px_rgba(11,36,54,0.5)]",
                      accent.wash,
                    )}
                  >
                    <span aria-hidden className={cn("absolute left-0 top-0 h-1 w-full bg-gradient-to-r", accent.bar)} />

                    <div className="flex items-start justify-between">
                      <span
                        className={cn(
                          "grid h-12 w-12 place-items-center rounded-2xl transition-colors duration-300 group-hover:text-white",
                          accent.icon,
                        )}
                      >
                        <Icon name={venture.icon} className="h-5 w-5" />
                      </span>
                      <span className="text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-togt-navy/30">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="mt-6 text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-togt-navy/40">
                      {venture.category}
                    </p>
                    <h3 className="display mt-2 text-[1.65rem] leading-tight text-togt-navy">{venture.name}</h3>
                    <p className="mt-1 text-[0.8rem] font-semibold text-togt-blue/80">{venture.tagline}</p>
                    <p className="mt-4 line-clamp-3 text-[0.84rem] leading-relaxed text-togt-navy/55">
                      {venture.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-6">
                      <span className="text-[0.66rem] font-extrabold uppercase tracking-[0.18em] text-togt-navy/35">
                        {venture.status === "soon" ? "Coming soon" : "Explore"}
                      </span>
                      <span className="grid h-9 w-9 place-items-center rounded-full border border-togt-navy/10 bg-white/80 text-togt-navy transition group-hover:border-togt-navy group-hover:bg-togt-navy group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </Stagger>

        <Reveal delay={0.1} className="mt-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border border-togt-blue/12 bg-gradient-to-r from-togt-blue/8 via-white to-togt-orange/8 px-6 py-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-togt-orange shadow-sm">
                <Icon name="plane" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-togt-navy">Looking for travel?</p>
                <p className="mt-0.5 text-[0.8rem] text-togt-navy/55">
                  TOGT Tour & Travel and Guzo Ethiopia are featured above — or browse the full travel website.
                </p>
              </div>
            </div>
            <Link
              href="https://travel.togttrading.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-togt-navy px-5 py-3 text-[0.72rem] font-bold text-white transition hover:bg-togt-blue"
            >
              Visit TOGT Travel <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
