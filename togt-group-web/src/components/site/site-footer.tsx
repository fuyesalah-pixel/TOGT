import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { GroupContent } from "@/lib/content";
import { isExternal, safeHref } from "@/lib/content";
import { Icon } from "@/lib/icons";
import { Logo } from "./logo";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  telegram: "Telegram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

export function SiteFooter({ content }: { content: GroupContent }) {
  const socials = Object.entries(content.contact.socials).filter(([, href]) => Boolean(href));
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-togt-navy text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-togt-blue/25 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-[360px] w-[360px] rounded-full bg-togt-orange/15 blur-[120px]"
      />

      <div className="container-luxe relative z-10 pb-10 pt-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <Logo text={content.brand.logoText} sub={content.brand.logoSub} src={content.brand.logoSrc} tone="light" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">{content.footer.blurb}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" /> {content.brand.hq}
            </p>
          </div>

          <div>
            <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.26em] text-togt-orange">Businesses</p>
            <ul className="mt-5 space-y-3">
              {content.ventures.slice(0, 6).map((venture) => (
                <li key={venture.slug}>
                  <Link
                    href={venture.href && !venture.external ? venture.href : `/business/${venture.slug}`}
                    className="group inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
                  >
                    <Icon name={venture.icon} className="h-3.5 w-3.5 text-white/30 transition group-hover:text-togt-orange" />
                    {venture.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.26em] text-togt-orange">Company</p>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { label: "The group", href: "/#group" },
                { label: "All businesses", href: "/business" },
                { label: "About TOGT", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "TOGT Tour & Travel", href: "https://travel.togttrading.com" },
              ].map((item) => (
                <li key={item.label}>
                  {isExternal(item.href) ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-white/55 transition hover:text-white"
                    >
                      {item.label} <ArrowUpRight className="h-3 w-3 text-togt-orange" />
                    </a>
                  ) : (
                    <Link href={item.href} className="text-white/55 transition hover:text-white">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.26em] text-togt-orange">Get in touch</p>
            <ul className="mt-5 space-y-4 text-sm text-white/55">
              <li>
                <a href={`mailto:${content.contact.email}`} className="flex items-start gap-3 transition hover:text-white">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-togt-orange" />
                  {content.contact.email}
                </a>
              </li>
              {content.contact.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={safeHref(phone.href)} className="flex items-start gap-3 transition hover:text-white">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-togt-orange" />
                    {phone.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={safeHref(content.contact.mapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-togt-orange" />
                  <span>{content.contact.address}</span>
                </a>
              </li>
            </ul>
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socials.map(([key, href]) => (
                  <a
                    key={key}
                    href={safeHref(href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-wider text-white/55 transition hover:border-togt-orange/40 hover:text-white"
                  >
                    {SOCIAL_LABELS[key] ?? key}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 overflow-hidden">
          <p className="display select-none bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-center text-[clamp(4rem,15vw,13rem)] font-semibold leading-[0.8] text-transparent">
            {content.brand.shortName}
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[0.7rem] text-white/35 sm:flex-row">
          <p>
            © {year} {content.footer.note}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="transition hover:text-white">
              About
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              Contact
            </Link>
            <span className="hidden text-white/20 sm:inline">·</span>
            <span>Made in Ethiopia</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
