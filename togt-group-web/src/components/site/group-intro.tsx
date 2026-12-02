import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { GroupContent } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { LuxeButton, SectionHeading } from "./ui";
import { Reveal, Stagger, StaggerItem } from "./reveal";
import { Logo } from "./logo";

export function GroupIntro({ content }: { content: GroupContent }) {
  const branches = content.ventures.slice(0, 6);

  return (
    <section id="group" className="noise relative overflow-hidden bg-togt-cream py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/3 h-[460px] w-[460px] rounded-full bg-togt-orange/10 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-togt-blue/10 blur-[120px]"
      />

      <div className="container-luxe relative z-10 grid items-start gap-16 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="lg:sticky lg:top-28">
          <Reveal>
            <SectionHeading
              eyebrow="The parent company"
              title={
                <>
                  One parent.
                  <br />
                  <span className="text-gradient-blue">Many businesses.</span>
                </>
              }
              subtitle={content.brand.intro}
            />
          </Reveal>

          <Reveal delay={0.12} className="mt-8">
            <div className="flex flex-wrap items-center gap-4">
              <LuxeButton href="/about" variant="dark">
                About the group
              </LuxeButton>
              <Link
                href="/business"
                className="group inline-flex items-center gap-2 text-sm font-bold text-togt-navy/60 transition hover:text-togt-blue"
              >
                See every business
                <ArrowUpRight className="h-4 w-4 text-togt-orange transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.2} className="mt-10">
            <div className="flex items-center gap-5 rounded-2xl border border-togt-navy/8 bg-white/60 p-5 backdrop-blur">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-togt-navy text-white">
                <Icon name="globe" className="h-5 w-5 text-togt-orange" />
              </span>
              <div>
                <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.22em] text-togt-blue">Headquarters</p>
                <p className="mt-1 text-sm font-semibold text-togt-navy">{content.brand.hq}</p>
                <p className="mt-0.5 text-xs text-togt-navy/50">{content.brand.tagline}</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Group tree */}
        <Reveal delay={0.1}>
          <div className="relative rounded-[2rem] border border-togt-navy/8 bg-white/70 p-6 shadow-luxe-sm backdrop-blur sm:p-8">
            <div aria-hidden className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_50%_0%,rgba(31,103,177,0.08),transparent_60%)]" />

            <div className="relative">
              <div className="mx-auto flex max-w-sm items-center justify-between gap-4 rounded-2xl border border-togt-blue/15 bg-gradient-to-br from-white to-togt-cream p-4 shadow-sm">
                <Logo text={content.brand.logoText} sub={content.brand.logoSub} src={content.brand.logoSrc} />
                <span className="rounded-full bg-togt-navy px-3 py-1.5 text-[0.55rem] font-extrabold uppercase tracking-[0.18em] text-white">
                  Parent
                </span>
              </div>

              <div className="mx-auto h-8 w-px bg-gradient-to-b from-togt-blue/40 to-togt-orange/50" />
              <div className="mx-auto h-px w-2/3 bg-gradient-to-r from-transparent via-togt-navy/15 to-transparent" />

              <Stagger className="mt-6 grid gap-2.5 sm:grid-cols-2" stagger={0.06}>
                {branches.map((venture) => (
                  <StaggerItem key={venture.slug}>
                    <Link
                      href={venture.href && !venture.external ? venture.href : `/business/${venture.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-transparent bg-togt-cream/80 px-3.5 py-3 transition-all duration-300 hover:border-togt-blue/20 hover:bg-white hover:shadow-sm"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-togt-blue shadow-sm transition group-hover:bg-togt-blue group-hover:text-white">
                        <Icon name={venture.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[0.76rem] font-bold text-togt-navy">{venture.name}</span>
                        <span className="block text-[0.6rem] font-semibold uppercase tracking-wider text-togt-navy/40">
                          {venture.category}
                        </span>
                      </span>
                      <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-togt-navy/20 transition group-hover:text-togt-orange" />
                    </Link>
                  </StaggerItem>
                ))}
              </Stagger>

              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-togt-navy/12 px-4 py-3 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-togt-navy/40">
                <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" />
                And growing
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
