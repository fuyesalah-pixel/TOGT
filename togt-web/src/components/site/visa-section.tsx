"use client";

import { useTranslations } from "next-intl";
import {
  Plane,
  Stethoscope,
  Users,
  FileCheck2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSmartForm } from "@/components/smart-form/smart-form-context";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

export function VisaSection() {
  const t = useTranslations("Visa");
  const { openTab } = useSmartForm();

  const visaTypes = [
    { icon: Plane, label: t("typeVisit") },
    { icon: Stethoscope, label: t("typeMedical") },
    { icon: Users, label: t("typeFamily") },
  ];

  const steps = [
    { title: t("step1Title"), body: t("step1Body") },
    { title: t("step2Title"), body: t("step2Body") },
    { title: t("step3Title"), body: t("step3Body") },
  ];

  return (
    <section id="visa" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
      <motion.div
        className="relative overflow-hidden rounded-[2rem] bg-[#0E2E40] shadow-2xl shadow-[#12394F]/20 ring-1 ring-white/10"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {/* Ambient glows + dot grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(130deg,#0E2E40_0%,#12394F_48%,#0A2333_100%)]" />
          <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[#FF9300]/25 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#1F67B1]/35 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
              backgroundSize: "26px 26px",
            }}
          />
        </div>

        <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:p-14">
          {/* ── Left: pitch ─────────────────────────────────────────── */}
          <div>
            <div className="flex items-center gap-3">
              <div className="h-[2px] w-8 rounded-full bg-gradient-to-r from-transparent to-[#FF9300] md:w-10" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#FF9300] md:text-xs">
                Hassle-Free Visas
              </span>
            </div>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl md:text-[2.85rem]">
              Visa <span className="text-[#FF9300]">Processing</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
              {t("body")}
            </p>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {visaTypes.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FF9300]" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <button
                onClick={() => openTab("visa")}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF9300] to-[#FFB03A] px-7 py-3.5 text-sm font-bold text-[#0E2E40] shadow-lg shadow-[#FF9300]/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#FF9300]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9300] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2E40]"
              >
                {t("cta")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <p className="flex items-start gap-2 text-xs leading-relaxed text-white/60">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/90" />
                {t("tagline")}
              </p>
            </div>
          </div>

          {/* ── Right: tracking card ────────────────────────────────── */}
          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#FF9300]/25 via-transparent to-[#1F67B1]/40 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-white/80">
                  <FileCheck2 className="h-4 w-4 text-[#FF9300]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]">
                    {t("statusLabel")}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  {t("statusValue")}
                </span>
              </div>

              <ol className="mt-5 space-y-4">
                {steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF9300] text-[13px] font-bold text-[#0E2E40] ring-4 ring-[#FF9300]/15">
                        {i + 1}
                      </span>
                      {i < steps.length - 1 && (
                        <span className="mt-1.5 w-px flex-1 bg-gradient-to-b from-[#FF9300]/60 to-white/10" />
                      )}
                    </div>
                    <div className={i < steps.length - 1 ? "pb-2" : ""}>
                      <p className="text-sm font-semibold text-white">{step.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/60">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
