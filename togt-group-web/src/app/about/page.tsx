import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { getGroupContent } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { CountUp, LuxeButton, SectionHeading } from "@/components/site/ui";
import { ValuesSection } from "@/components/site/values-section";
import { CtaSection } from "@/components/site/cta-section";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "About the group",
  description:
    "The story behind TOGT Trading PLC — an Ethiopian group built on IATA-accredited travel, trusted trade and a standard of care that carries across every business.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const content = await getGroupContent();

  return (
    <>
      <section className="noise relative overflow-hidden bg-togt-navy pb-20 pt-16 sm:pb-24 sm:pt-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-togt-blue/25 blur-[110px]"
        />
        <div className="container-luxe relative z-10">
          <div className="max-w-3xl">
            <SectionHeading
              tone="light"
              eyebrow={`About ${content.brand.name}`}
              title={
                <>
                  Built in Ethiopia.
                  <br />
                  <span className="text-togt-orange italic">Open to the world.</span>
                </>
              }
              subtitle={content.brand.intro}
            />
            <div className="mt-8 flex flex-wrap gap-2">
              {[content.brand.hq, "Travel · Trade · Industry", content.brand.tagline].map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-white/50"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" /> {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] backdrop-blur-md lg:grid-cols-4">
            {content.metrics.map((metric) => (
              <div key={metric.label} className="px-6 py-6">
                <p className="display text-[clamp(1.8rem,3vw,2.5rem)] text-white">
                  <CountUp value={metric.value} />
                </p>
                <p className="mt-1 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white/40">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-togt-cream py-20 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
        <div className="container-luxe relative z-10 grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-togt-sand shadow-luxe-sm">
                {content.about.image ? (
                  <Image
                    src={content.about.image}
                    alt={content.brand.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-togt-blue/25 via-togt-sand to-togt-orange/25" />
                )}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-togt-navy/80 via-togt-navy/10 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <Quote className="h-6 w-6 text-togt-orange" />
                  <p className="mt-3 font-display text-2xl leading-snug text-white">
                    “Say what we will do. Do it properly. Stay reachable.”
                  </p>
                  <p className="mt-3 text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-white/50">
                    The TOGT operating standard
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <SectionHeading eyebrow={content.about.eyebrow} title={content.about.title} />
              <div className="mt-6 space-y-4">
                {content.about.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[0.96rem] leading-relaxed text-togt-navy/60">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <div className="mt-12">
              <p className="eyebrow">The path so far</p>
              <div className="relative mt-6 space-y-8 border-l border-togt-navy/10 pl-6">
                {content.about.milestones.map((milestone, index) => (
                  <Reveal key={`${milestone.label}-${index}`} delay={index * 0.06}>
                    <div className="relative">
                      <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-togt-cream bg-togt-orange shadow-[0_0_0_3px_rgba(255,147,0,0.15)]" />
                      <p className="text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-togt-blue">
                        {milestone.label}
                      </p>
                      <h3 className="mt-1.5 text-[1.05rem] font-bold text-togt-navy">{milestone.title}</h3>
                      <p className="mt-1.5 max-w-xl text-[0.86rem] leading-relaxed text-togt-navy/55">
                        {milestone.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ValuesSection content={content} />

      <section className="relative overflow-hidden bg-togt-cream py-20 sm:py-24">
        <div className="container-luxe relative z-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeading
                eyebrow="The group today"
                title="One parent company, many specialist teams."
                subtitle="Each division keeps its own focus and client base, supported by shared standards and a single point of accountability."
              />
              <LuxeButton href="/business" variant="dark" size="sm">
                Explore the businesses
              </LuxeButton>
            </div>
          </Reveal>

          <Stagger className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" stagger={0.05}>
            {content.ventures.map((venture) => (
              <StaggerItem key={venture.slug} className="h-full">
                <Link
                  href={`/business/${venture.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-togt-navy/8 bg-white/70 p-4 backdrop-blur transition hover:border-togt-blue/25 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-togt-cream text-togt-blue transition group-hover:bg-togt-blue group-hover:text-white">
                      <Icon name={venture.icon} className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-togt-navy/20 transition group-hover:text-togt-orange" />
                  </div>
                  <p className="mt-4 text-[0.58rem] font-extrabold uppercase tracking-[0.16em] text-togt-navy/35">
                    {venture.category}
                  </p>
                  <p className="mt-1 text-[0.86rem] font-bold text-togt-navy">{venture.name}</p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaSection content={content} />
    </>
  );
}
