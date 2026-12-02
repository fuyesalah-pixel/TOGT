import type { Sector } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { Reveal } from "./reveal";
import { SectionHeading } from "./ui";

function Row({ sectors, reverse = false }: { sectors: Sector[]; reverse?: boolean }) {
  const items = [...sectors, ...sectors];
  return (
    <div className="mask-fade-x flex overflow-hidden">
      <div
        className="flex w-max animate-marquee items-center gap-3 pause-on-hover"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {items.map((sector, index) => (
          <div
            key={`${sector.name}-${index}`}
            className="flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 backdrop-blur-sm transition hover:border-togt-orange/40 hover:bg-white/[0.08]"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-togt-orange/15 text-togt-orange">
              <Icon name={sector.icon} className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-bold text-white/80">{sector.name}</span>
            <span className="hidden text-[0.65rem] text-white/30 sm:inline">{sector.blurb}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SectorsSection({ sectors }: { sectors: Sector[] }) {
  const half = Math.ceil(sectors.length / 2);
  return (
    <section className="noise relative overflow-hidden bg-togt-navy py-24 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-mesh-blue" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-togt-blue/15 blur-[120px]"
      />

      <div className="container-luxe relative z-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              tone="light"
              eyebrow="What we trade"
              title={
                <>
                  Goods with origin.
                  <br />
                  <span className="text-togt-orange italic">Delivered with intent.</span>
                </>
              }
              subtitle="From Ethiopian coffee and oilseeds to textiles, equipment and consumer goods — our sectors are chosen for real demand and real supply."
            />
            <div className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
              {["Sourcing", "Quality", "Documentation", "Delivery"].map((step, index) => (
                <span
                  key={step}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-white/55"
                >
                  <span className="text-togt-orange">0{index + 1}</span> {step}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="relative z-10 mt-14 space-y-3">
        <Row sectors={sectors.slice(0, half)} />
        <Row sectors={sectors.slice(half)} reverse />
      </div>

      <div className="container-luxe relative z-10 mt-14">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-5 backdrop-blur-sm sm:flex-row sm:items-center">
            <p className="text-sm text-white/55">
              Have a product to source or a market to reach? We respond to serious trade enquiries within one business day.
            </p>
            <a
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-togt-orange px-5 py-2.5 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-togt-navy transition hover:bg-white"
            >
              Send a trade enquiry
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
