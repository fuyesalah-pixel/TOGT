import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { getGroupContent } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { LuxeButton, SectionHeading } from "@/components/site/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { CtaSection } from "@/components/site/cta-section";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Businesses",
  description:
    "Explore every TOGT Trading PLC business: travel, tickets and tourism, import & export, textile and garment, agriculture, construction, logistics and technology.",
  alternates: { canonical: "/business" },
};

const ACCENT_RING: Record<string, string> = {
  blue: "from-togt-blue/15 to-transparent",
  orange: "from-togt-orange/20 to-transparent",
  gold: "from-togt-gold/20 to-transparent",
  navy: "from-togt-navy/12 to-transparent",
  green: "from-emerald-700/15 to-transparent",
};

export default async function BusinessPage() {
  const content = await getGroupContent();

  return (
    <>
      <section className="noise relative overflow-hidden bg-togt-navy pb-20 pt-16 sm:pb-24 sm:pt-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full bg-togt-orange/15 blur-[110px]"
        />
        <div className="container-luxe relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-white/40 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the group
          </Link>
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <SectionHeading
              tone="light"
              eyebrow="The group portfolio"
              title={
                <>
                  Every business,
                  <br />
                  <span className="text-togt-orange italic">one standard.</span>
                </>
              }
              subtitle="TOGT Trading PLC is the parent company. Each division serves a distinct market, backed by shared compliance, finance and operating discipline."
            />
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
              <p className="display text-5xl text-white">{String(content.ventures.length).padStart(2, "0")}</p>
              <p className="mt-1 text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-white/40">Business lines</p>
              <p className="mt-4 text-[0.82rem] leading-relaxed text-white/50">
                Travel and tourism remain our flagship. Trade, textile and industry are the next chapter.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-togt-cream py-20 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
        <div className="container-luxe relative z-10">
          <Stagger className="grid gap-5 md:grid-cols-2" stagger={0.06}>
            {content.ventures.map((venture, index) => (
              <StaggerItem key={venture.slug} className="h-full">
                <Link
                  href={`/business/${venture.slug}`}
                  className="card-hover group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-togt-navy/8 bg-white p-6 shadow-[0_18px_50px_-40px_rgba(11,36,54,0.5)] sm:p-7"
                >
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br blur-2xl ${
                      ACCENT_RING[venture.accent] ?? ACCENT_RING.blue
                    }`}
                  />
                  <div className="relative flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-togt-cream text-togt-blue transition group-hover:bg-togt-blue group-hover:text-white">
                        <Icon name={venture.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-togt-navy/40">
                          {venture.category}
                        </p>
                        <h2 className="display mt-0.5 text-[1.5rem] leading-tight text-togt-navy">{venture.name}</h2>
                      </div>
                    </div>
                    <span className="font-display text-3xl text-togt-navy/10">0{index + 1}</span>
                  </div>

                  <p className="relative mt-4 text-[0.88rem] leading-relaxed text-togt-navy/55">{venture.description}</p>

                  <div className="relative mt-5 flex flex-wrap gap-1.5">
                    {venture.features.slice(0, 4).map((feature) => (
                      <span
                        key={feature}
                        className="rounded-full border border-togt-navy/8 bg-togt-cream/70 px-2.5 py-1 text-[0.62rem] font-bold text-togt-navy/60"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div className="relative mt-auto flex items-center justify-between pt-6">
                    <span className="text-[0.66rem] font-extrabold uppercase tracking-[0.18em] text-togt-blue">
                      {venture.slug === "travel" ? "Visit the website" : "Explore division"}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-togt-navy/10 text-togt-navy transition group-hover:border-togt-navy group-hover:bg-togt-navy group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal delay={0.1} className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-togt-navy/8 bg-white/70 px-6 py-5 backdrop-blur sm:flex-row">
            <p className="text-sm text-togt-navy/55">
              Not sure which division fits? Send one enquiry and we will route it internally.
            </p>
            <LuxeButton href="/contact" variant="dark" size="sm">
              Contact the group
            </LuxeButton>
          </Reveal>
        </div>
      </section>

      <CtaSection content={content} />
    </>
  );
}
