import type { GroupContent } from "@/lib/content";
import { Mail, Phone } from "lucide-react";
import { Reveal } from "./reveal";
import { LuxeButton, Pill } from "./ui";

export function CtaSection({ content }: { content: GroupContent }) {
  return (
    <section className="relative overflow-hidden bg-togt-cream py-20 sm:py-28">
      <div className="container-luxe">
        <Reveal>
          <div className="noise relative overflow-hidden rounded-[2.25rem] bg-togt-navy px-6 py-14 shadow-luxe sm:px-12 sm:py-16 lg:px-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
            <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-30" />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-24 h-[380px] w-[380px] rounded-full bg-togt-orange/20 blur-[100px]"
            />
            <div aria-hidden className="absolute -bottom-32 -left-24 h-[320px] w-[320px] rounded-full border border-white/10" />
            <div aria-hidden className="absolute -bottom-44 -left-36 h-[440px] w-[440px] rounded-full border border-white/[0.06]" />

            <div className="relative z-10 mx-auto max-w-3xl text-center">
              <Pill tone="dark">{content.cta.eyebrow}</Pill>
              <h2 className="display mt-6 text-balance text-[clamp(2.2rem,4.6vw,3.9rem)] text-white">
                {content.cta.title}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-balance text-[0.96rem] leading-relaxed text-white/55">
                {content.cta.subtitle}
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <LuxeButton href={content.cta.primary.href} size="lg">
                  {content.cta.primary.label}
                </LuxeButton>
                <LuxeButton
                  href={content.cta.secondary.href}
                  variant="secondary"
                  size="lg"
                  showArrow={false}
                  className="border-white/15 bg-transparent text-white hover:border-white/40 hover:bg-white/5"
                >
                  {content.cta.secondary.label}
                </LuxeButton>
              </div>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 text-sm text-white/45 sm:flex-row sm:gap-8">
                <a href={`mailto:${content.contact.email}`} className="inline-flex items-center gap-2 transition hover:text-white">
                  <Mail className="h-4 w-4 text-togt-orange" /> {content.contact.email}
                </a>
                {content.contact.phones[0] && (
                  <a href={content.contact.phones[0].href} className="inline-flex items-center gap-2 transition hover:text-white">
                    <Phone className="h-4 w-4 text-togt-orange" /> {content.contact.phones[0].label}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
