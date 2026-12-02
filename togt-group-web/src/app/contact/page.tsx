import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { getGroupContent, isExternal, safeHref } from "@/lib/content";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/ui";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact TOGT Trading PLC in Addis Ababa — travel, import & export, textile and business enquiries. Email info@togttrading.com or call +251 99 797 9741.",
  alternates: { canonical: "/contact" },
};

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  telegram: "Telegram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: { division?: string };
}) {
  const content = await getGroupContent();
  const socials = Object.entries(content.contact.socials).filter(([, href]) => Boolean(href));

  return (
    <>
      <section className="noise relative overflow-hidden bg-togt-navy pb-16 pt-16 sm:pb-20 sm:pt-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-0 h-[380px] w-[380px] rounded-full bg-togt-orange/15 blur-[110px]"
        />
        <div className="container-luxe relative z-10">
          <SectionHeading
            tone="light"
            eyebrow="Contact the group"
            title={
              <>
                Let&apos;s start a
                <br />
                <span className="text-togt-orange italic">conversation.</span>
              </>
            }
            subtitle="Whether it is a journey, a shipment, a textile programme or a partnership — tell us what you need and we will route it to the right team."
          />
        </div>
      </section>

      <section className="relative overflow-hidden bg-togt-cream py-16 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
        <div className="container-luxe relative z-10 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <ContactForm divisions={content.ventures} defaultDivision={searchParams.division ?? ""} />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="noise relative overflow-hidden rounded-[1.75rem] bg-togt-navy p-7 text-white shadow-luxe sm:p-8">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
              <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-30" />
              <div className="relative z-10">
                <p className="eyebrow-light">Direct lines</p>
                <h3 className="display mt-3 text-3xl text-white">The group office</h3>

                <div className="mt-7 space-y-5">
                  <a href={`mailto:${content.contact.email}`} className="group flex items-start gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-togt-orange ring-1 ring-white/10 transition group-hover:bg-togt-orange group-hover:text-togt-navy">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/35">Email</span>
                      <span className="mt-0.5 block break-all text-sm font-semibold text-white/80 transition group-hover:text-white">
                        {content.contact.email}
                      </span>
                    </span>
                  </a>

                  {content.contact.phones.map((phone) => (
                    <a key={phone.href} href={safeHref(phone.href)} className="group flex items-start gap-4">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-togt-orange ring-1 ring-white/10 transition group-hover:bg-togt-orange group-hover:text-togt-navy">
                        <Phone className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/35">Phone</span>
                        <span className="mt-0.5 block text-sm font-semibold text-white/80 transition group-hover:text-white">
                          {phone.label}
                        </span>
                      </span>
                    </a>
                  ))}

                  <a
                    href={safeHref(content.contact.mapUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-4"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-togt-orange ring-1 ring-white/10 transition group-hover:bg-togt-orange group-hover:text-togt-navy">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/35">Office</span>
                      <span className="mt-0.5 block text-sm font-semibold leading-relaxed text-white/80 transition group-hover:text-white">
                        {content.contact.address}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[0.62rem] font-bold text-togt-orange">
                        Open in maps <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </span>
                  </a>

                  <div className="flex items-start gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-togt-orange ring-1 ring-white/10">
                      <Clock className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/35">Hours</span>
                      <span className="mt-0.5 block text-sm font-semibold text-white/80">{content.contact.hours}</span>
                    </span>
                  </div>
                </div>

                {socials.length > 0 && (
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <p className="text-[0.58rem] font-extrabold uppercase tracking-[0.2em] text-white/35">Follow</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {socials.map(([key, href]) => (
                        <a
                          key={key}
                          href={safeHref(href)}
                          target={isExternal(href) ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-wider text-white/55 transition hover:border-togt-orange/40 hover:text-white"
                        >
                          {SOCIAL_LABELS[key] ?? key}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-togt-navy/8 bg-white/70 p-5 backdrop-blur">
              <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-togt-blue">Travel enquiries</p>
              <p className="mt-2 text-sm leading-relaxed text-togt-navy/55">
                For flights, Umrah packages and tours, the fastest route is the dedicated travel website.
              </p>
              <a
                href="https://travel.togttrading.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-togt-navy transition hover:text-togt-blue"
              >
                travel.togttrading.com <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
