import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { getGroupContent, getVenture } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { LuxeButton, Pill, SectionHeading } from "@/components/site/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { CtaSection } from "@/components/site/cta-section";

export const revalidate = 30;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const content = await getGroupContent();
  const venture = getVenture(content, params.slug);
  if (!venture) return { title: "Business not found" };
  return {
    title: venture.name,
    description: venture.description,
    alternates: { canonical: `/business/${venture.slug}` },
    openGraph: {
      title: `${venture.name} · ${content.brand.name}`,
      description: venture.description,
      url: `/business/${venture.slug}`,
    },
  };
}

export default async function VenturePage({ params }: Props) {
  const content = await getGroupContent();
  const venture = getVenture(content, params.slug);
  if (!venture) notFound();

  const ctaHref = venture.href || `/contact?division=${venture.slug}`;
  const related = content.ventures.filter((item) => item.slug !== venture.slug).slice(0, 3);

  return (
    <>
      <section className="noise relative overflow-hidden bg-togt-navy pb-16 pt-14 sm:pb-20 sm:pt-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-0 h-[380px] w-[380px] rounded-full bg-togt-orange/15 blur-[110px]"
        />
        <div className="container-luxe relative z-10">
          <Link
            href="/business"
            className="inline-flex items-center gap-2 text-[0.64rem] font-extrabold uppercase tracking-[0.2em] text-white/40 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All businesses
          </Link>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Pill tone="dark">{venture.category}</Pill>
              <h1 className="display mt-5 text-balance text-[clamp(2.4rem,5.2vw,4.6rem)] text-white">{venture.name}</h1>
              <p className="mt-3 font-display text-2xl italic text-togt-orange">{venture.tagline}</p>
              <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-white/60">{venture.description}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <LuxeButton href={ctaHref} size="lg">
                  {venture.ctaLabel}
                </LuxeButton>
                <LuxeButton
                  href="/contact"
                  variant="secondary"
                  showArrow={false}
                  className="border-white/15 bg-transparent text-white hover:border-white/40 hover:bg-white/5"
                >
                  Contact the group
                </LuxeButton>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {venture.features.map((feature) => (
                  <span
                    key={feature}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-white/50"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.04] shadow-luxe">
                {venture.image ? (
                  <Image
                    src={venture.image}
                    alt={venture.name}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(31,103,177,0.35),rgba(11,36,54,0.9))]">
                    <div aria-hidden className="absolute inset-0 grid-lines-dark opacity-60" />
                    <div className="relative text-center">
                      <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-white/10 text-togt-orange ring-1 ring-white/20 backdrop-blur">
                        <Icon name={venture.icon} className="h-9 w-9" strokeWidth={1.2} />
                      </span>
                      <p className="mt-4 text-[0.62rem] font-extrabold uppercase tracking-[0.3em] text-white/40">
                        TOGT Group
                      </p>
                    </div>
                  </div>
                )}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-togt-navy/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-togt-navy/60 px-3.5 py-1.5 text-[0.56rem] font-extrabold uppercase tracking-[0.18em] text-white/70 backdrop-blur">
                    {venture.status === "soon" ? "Coming soon" : "Active division"}
                  </span>
                  {venture.href && venture.external && (
                    <a
                      href={venture.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-togt-navy"
                    >
                      Official site <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-togt-cream py-20 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-50" />
        <div className="container-luxe relative z-10 grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <SectionHeading eyebrow="The division" title="What we do" subtitle={venture.longDescription} />
            <div className="mt-8 rounded-2xl border border-togt-navy/8 bg-white p-5 shadow-sm">
              <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-togt-blue">Part of the group</p>
              <p className="mt-2 text-sm leading-relaxed text-togt-navy/60">
                {venture.name} operates under {content.brand.name}, sharing the group&apos;s finance, compliance and
                client-care standards.
              </p>
              <Link
                href="/#group"
                className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-togt-navy transition hover:text-togt-blue"
              >
                See the group structure <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange" />
              </Link>
            </div>
          </Reveal>

          <Stagger className="grid gap-4 sm:grid-cols-2" stagger={0.08}>
            {venture.highlights.map((highlight) => (
              <StaggerItem key={highlight.title} className="h-full">
                <div className="group h-full rounded-2xl border border-togt-navy/8 bg-white p-6 shadow-[0_18px_50px_-42px_rgba(11,36,54,0.5)] transition hover:border-togt-blue/25">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-togt-blue/8 text-togt-blue transition group-hover:bg-togt-blue group-hover:text-white">
                    <Check className="h-4 w-4" strokeWidth={2.6} />
                  </span>
                  <h3 className="mt-5 text-[1rem] font-bold text-togt-navy">{highlight.title}</h3>
                  <p className="mt-2 text-[0.84rem] leading-relaxed text-togt-navy/55">{highlight.description}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="container-luxe">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="How it works"
              title="Simple, documented, accountable."
              subtitle="Every division follows the same three-step engagement, so you always know who is responsible and what happens next."
            />
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { step: "01", title: "Tell us what you need", body: "One enquiry reaches the right division. We ask the few questions that actually matter." },
              { step: "02", title: "Get a clear scope", body: "We confirm availability, pricing, timelines and documentation before work starts." },
              { step: "03", title: "We deliver and follow up", body: "A named contact owns the outcome and stays reachable after delivery." },
            ].map((item, index) => (
              <Reveal key={item.step} delay={index * 0.08}>
                <div className="relative h-full rounded-2xl border border-togt-navy/8 bg-togt-cream/60 p-6">
                  <span className="display text-4xl text-togt-orange/70">{item.step}</span>
                  <h3 className="mt-4 text-[1rem] font-bold text-togt-navy">{item.title}</h3>
                  <p className="mt-2 text-[0.84rem] leading-relaxed text-togt-navy/55">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white pb-20 sm:pb-24">
        <div className="container-luxe">
          <div className="flex items-end justify-between gap-6">
            <SectionHeading eyebrow="Keep exploring" title="Other group businesses" />
            <Link
              href="/business"
              className="hidden shrink-0 items-center gap-1.5 text-sm font-bold text-togt-navy/50 transition hover:text-togt-blue sm:inline-flex"
            >
              View all <ArrowUpRight className="h-4 w-4 text-togt-orange" />
            </Link>
          </div>
          <Stagger className="mt-8 grid gap-4 sm:grid-cols-3" stagger={0.07}>
            {related.map((item) => (
              <StaggerItem key={item.slug} className="h-full">
                <Link
                  href={`/business/${item.slug}`}
                  className="card-hover group flex h-full flex-col rounded-2xl border border-togt-navy/8 bg-togt-cream/50 p-5"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-togt-blue shadow-sm transition group-hover:bg-togt-blue group-hover:text-white">
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <p className="mt-4 text-[0.58rem] font-extrabold uppercase tracking-[0.18em] text-togt-navy/35">
                    {item.category}
                  </p>
                  <h3 className="mt-1 text-[1rem] font-bold text-togt-navy">{item.name}</h3>
                  <p className="mt-2 line-clamp-2 text-[0.8rem] text-togt-navy/50">{item.tagline}</p>
                  <span className="mt-auto pt-4 text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-togt-blue">
                    Explore <ArrowUpRight className="ml-1 inline h-3 w-3" />
                  </span>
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
