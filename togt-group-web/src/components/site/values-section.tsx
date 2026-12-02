import type { GroupContent } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { Reveal, Stagger, StaggerItem } from "./reveal";
import { SectionHeading } from "./ui";

export function ValuesSection({ content }: { content: GroupContent }) {
  return (
    <section className="relative overflow-hidden bg-white py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,rgba(31,103,177,0.07),transparent_45%)]" />
      <div className="container-luxe relative z-10">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow={content.valuesHeading.eyebrow}
            title={content.valuesHeading.title}
            subtitle={content.valuesHeading.subtitle}
          />
        </Reveal>

        <Stagger className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-togt-navy/8 bg-togt-navy/8 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {content.values.map((value, index) => (
            <StaggerItem key={value.title} className="h-full">
              <div className="group relative flex h-full flex-col bg-white p-7 transition-colors duration-500 hover:bg-togt-cream">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-togt-blue/8 text-togt-blue transition-colors duration-300 group-hover:bg-togt-blue group-hover:text-white">
                    <Icon name={value.icon} className="h-5 w-5" />
                  </span>
                  <span className="font-display text-3xl text-togt-navy/10 transition-colors group-hover:text-togt-orange/30">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-7 text-[1.05rem] font-bold text-togt-navy">{value.title}</h3>
                <p className="mt-2.5 text-[0.86rem] leading-relaxed text-togt-navy/55">{value.description}</p>
                <span className="mt-6 h-px w-8 bg-togt-orange/50 transition-all duration-500 group-hover:w-14" />
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
