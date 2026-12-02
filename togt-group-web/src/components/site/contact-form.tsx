"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Send } from "lucide-react";
import type { Venture } from "@/lib/content";
import { cn } from "@/lib/utils";

const INPUT =
  "w-full rounded-xl border border-togt-navy/12 bg-white px-4 py-3 text-sm text-togt-navy shadow-sm outline-none transition placeholder:text-togt-navy/30 focus:border-togt-blue/60 focus:ring-4 focus:ring-togt-blue/10";

const LABEL = "mb-1.5 block text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-togt-navy/50";

type Status = "idle" | "sending" | "success" | "error";

export function ContactForm({
  divisions,
  defaultDivision = "",
}: {
  divisions: Venture[];
  defaultDivision?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    division: defaultDivision,
    message: "",
    website: "",
  });

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    if (!form.name.trim() || !form.message.trim()) {
      setError("Please add your name and a short message.");
      setStatus("error");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message || "We could not send your message. Please try again.");
      }
      setStatus("success");
      setForm({ name: "", email: "", phone: "", company: "", division: defaultDivision, message: "", website: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-[1.75rem] border border-emerald-700/15 bg-white p-8 text-center shadow-luxe-sm sm:p-12"
          >
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 15 }}
              className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-700 text-white shadow-[0_18px_40px_-18px_rgba(4,120,87,0.7)]"
            >
              <Check className="h-7 w-7" strokeWidth={3} />
            </motion.span>
            <h3 className="display mt-6 text-3xl text-togt-navy">Message received.</h3>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-togt-navy/55">
              Thank you — your enquiry is with the right team. We usually respond within one business day.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-togt-navy/12 px-5 py-2.5 text-[0.72rem] font-bold text-togt-navy transition hover:border-togt-blue/40"
            >
              Send another message <ArrowRight className="h-3.5 w-3.5 text-togt-orange" />
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={onSubmit}
            className="rounded-[1.75rem] border border-togt-navy/8 bg-white p-6 shadow-luxe-sm sm:p-8"
            noValidate
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Send an enquiry</p>
                <h2 className="display mt-2 text-3xl text-togt-navy">How can we help?</h2>
              </div>
              <span className="hidden h-11 w-11 place-items-center rounded-2xl bg-togt-orange/12 text-togt-orange sm:grid">
                <Send className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={LABEL}>
                  Full name *
                </label>
                <input id="name" name="name" value={form.name} onChange={update("name")} className={INPUT} placeholder="Your name" autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="company" className={LABEL}>
                  Company
                </label>
                <input id="company" name="company" value={form.company} onChange={update("company")} className={INPUT} placeholder="Optional" autoComplete="organization" />
              </div>
              <div>
                <label htmlFor="email" className={LABEL}>
                  Email
                </label>
                <input id="email" name="email" type="email" value={form.email} onChange={update("email")} className={INPUT} placeholder="you@company.com" autoComplete="email" />
              </div>
              <div>
                <label htmlFor="phone" className={LABEL}>
                  Phone
                </label>
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={update("phone")} className={INPUT} placeholder="+251 ..." autoComplete="tel" />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="division" className={LABEL}>
                Which business?
              </label>
              <select id="division" name="division" value={form.division} onChange={update("division")} className={cn(INPUT, "appearance-none")}>
                <option value="">Not sure — route it for me</option>
                {divisions.map((division) => (
                  <option key={division.slug} value={division.slug}>
                    {division.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label htmlFor="message" className={LABEL}>
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={update("message")}
                rows={5}
                className={cn(INPUT, "resize-none")}
                placeholder="Tell us what you need, quantities, dates or destinations — whatever helps us respond properly."
                required
              />
            </div>

            {/* Honeypot: real people never fill this in. */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
            </div>

            {error && (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.68rem] leading-relaxed text-togt-navy/40">
                We use your details only to respond to this enquiry.
              </p>
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-togt-orange to-togt-gold px-6 py-3.5 text-sm font-bold text-togt-navy shadow-[0_16px_40px_-16px_rgba(255,147,0,0.75)] transition hover:brightness-105 disabled:opacity-60"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send message <Send className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
