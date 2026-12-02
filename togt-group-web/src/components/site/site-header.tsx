"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Brand, Venture } from "@/lib/content";
import { isExternal, safeHref } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Icon } from "@/lib/icons";
import { Logo } from "./logo";

const NAV = [
  { label: "Home", href: "/" },
  { label: "The Group", href: "/#group" },
  { label: "Businesses", href: "/business", dropdown: true },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({ brand, ventures }: { brand: Brand; ventures: Venture[] }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(brand.announcement.enabled);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : href.startsWith("/") && !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50">
      {showAnnouncement && brand.announcement.enabled && brand.announcement.text && (
        <div className="relative hidden bg-togt-navy text-white md:block">
          <div className="container-luxe flex items-center justify-center gap-3 py-2.5 text-center text-[0.72rem] font-medium tracking-wide text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-togt-orange" />
            <span>{brand.announcement.text}</span>
            {brand.announcement.href && (
              <a
                href={safeHref(brand.announcement.href)}
                target={isExternal(safeHref(brand.announcement.href)) ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-togt-orange hover:text-white"
              >
                Learn more <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            <button
              type="button"
              aria-label="Dismiss announcement"
              onClick={() => setShowAnnouncement(false)}
              className="absolute right-5 text-white/40 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div
        className={cn(
          "transition-all duration-500",
          scrolled ? "glass border-b border-white/50 shadow-[0_18px_50px_-30px_rgba(11,36,54,0.4)]" : "bg-togt-cream/50 backdrop-blur-sm",
        )}
      >
        <div className="container-luxe flex h-[74px] items-center justify-between gap-4">
          <Link href="/" aria-label={`${brand.name} home`} className="shrink-0">
            <Logo text={brand.logoText} sub={brand.logoSub} src={brand.logoSrc} />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {NAV.map((item) => (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => item.dropdown && setDropdown(true)}
                onMouseLeave={() => item.dropdown && setDropdown(false)}
              >
                {item.dropdown ? (
                  <button
                    type="button"
                    aria-expanded={dropdown}
                    onClick={() => setDropdown((value) => !value)}
                    className={cn(
                      "flex items-center gap-1 text-[0.8rem] font-bold tracking-wide text-togt-navy/70 transition hover:text-togt-blue",
                      isActive(item.href) && "text-togt-blue",
                    )}
                  >
                    {item.label}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition", dropdown && "rotate-180")} />
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    data-active={isActive(item.href)}
                    className={cn(
                      "link-underline text-[0.8rem] font-bold tracking-wide text-togt-navy/70 transition hover:text-togt-blue",
                      isActive(item.href) && "text-togt-blue",
                    )}
                  >
                    {item.label}
                  </Link>
                )}

                {item.dropdown && (
                  <AnimatePresence>
                    {dropdown && (
                      <motion.div
                        initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-1/2 top-full w-[560px] -translate-x-1/2 pt-4"
                      >
                        <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/95 p-3 shadow-luxe backdrop-blur-xl">
                          <div className="grid grid-cols-2 gap-1">
                            {ventures.slice(0, 8).map((venture) => (
                              <Link
                                key={venture.slug}
                                href={venture.href && !venture.external ? venture.href : `/business/${venture.slug}`}
                                className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-togt-cream"
                              >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-togt-blue/8 text-togt-blue transition group-hover:bg-togt-blue group-hover:text-white">
                                  <Icon name={venture.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[0.78rem] font-bold text-togt-navy">{venture.name}</span>
                                  <span className="mt-0.5 block truncate text-[0.68rem] text-togt-navy/50">{venture.category}</span>
                                </span>
                              </Link>
                            ))}
                          </div>
                          <Link
                            href="/business"
                            className="mt-2 flex items-center justify-between rounded-2xl bg-togt-navy px-4 py-3 text-[0.72rem] font-bold text-white transition hover:bg-togt-ink"
                          >
                            See all businesses <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange" />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="https://travel.togttrading.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-togt-navy px-5 py-2.5 text-[0.72rem] font-bold text-white transition hover:bg-togt-blue sm:inline-flex"
            >
              TOGT Travel <ArrowUpRight className="h-3.5 w-3.5 text-togt-orange" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-togt-navy/10 bg-white/70 text-togt-navy lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-togt-navy/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={reduce ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduce ? undefined : { x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-[min(88vw,400px)] flex-col bg-togt-cream shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-togt-navy/10 px-6 py-5">
                <Logo text={brand.logoText} sub={brand.logoSub} src={brand.logoSrc} />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="grid h-10 w-10 place-items-center rounded-full border border-togt-navy/10 bg-white text-togt-navy"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-8">
                <p className="eyebrow">Navigate</p>
                <nav className="mt-5 flex flex-col" aria-label="Mobile">
                  {NAV.map((item, index) => (
                    <motion.div
                      key={item.href}
                      initial={reduce ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + index * 0.05, duration: 0.4 }}
                    >
                      <Link
                        href={item.href}
                        className="flex items-center justify-between border-b border-togt-navy/8 py-4 text-[1.35rem] font-semibold text-togt-navy"
                      >
                        <span className="display">{item.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-togt-orange" />
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <p className="eyebrow mt-10">Businesses</p>
                <div className="mt-4 grid grid-cols-1 gap-1.5">
                  {ventures.slice(0, 8).map((venture) => (
                    <Link
                      key={venture.slug}
                      href={venture.href && !venture.external ? venture.href : `/business/${venture.slug}`}
                      className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 text-[0.82rem] font-bold text-togt-navy"
                    >
                      <Icon name={venture.icon} className="h-4 w-4 text-togt-blue" />
                      {venture.name}
                    </Link>
                  ))}
                </div>

                <Link
                  href="https://travel.togttrading.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 flex items-center justify-center gap-2 rounded-full bg-togt-orange px-6 py-4 text-sm font-bold text-togt-navy shadow-glow"
                >
                  Visit TOGT Travel <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
