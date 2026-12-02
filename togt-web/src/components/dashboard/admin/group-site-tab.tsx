"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { ApiError, apiUpload } from "@/lib/api/client";
import {
  getGroupSite,
  getGroupSiteBaseline,
  listGroupInquiries,
  saveGroupSite,
  updateGroupInquiry,
  type GroupInquiry,
  type GroupSiteContent,
  type GroupVenture,
} from "@/lib/api/groupSite";
import { useToast } from "@/components/providers";

const TABS = [
  { id: "brand", label: "Brand" },
  { id: "hero", label: "Hero" },
  { id: "travel", label: "Travel flagship" },
  { id: "about", label: "About & values" },
  { id: "businesses", label: "Businesses" },
  { id: "sectors", label: "Sectors & metrics" },
  { id: "contact", label: "Contact & SEO" },
  { id: "inquiries", label: "Inquiries" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const ICON_OPTIONS = [
  "plane",
  "compass",
  "ship",
  "shirt",
  "coffee",
  "building",
  "truck",
  "cpu",
  "globe",
  "shield",
  "route",
  "handshake",
  "leaf",
  "scissors",
  "settings",
  "package",
  "sparkles",
];

const ACCENT_OPTIONS: GroupVenture["accent"][] = ["blue", "orange", "gold", "navy", "green"];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(patch)) return base;
  if (!isPlainObject(base)) return (patch as T) ?? base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const current = (base as Record<string, unknown>)[key];
    if (Array.isArray(value)) out[key] = value;
    else if (isPlainObject(value) && isPlainObject(current)) out[key] = deepMerge(current, value);
    else if (value !== undefined) out[key] = value;
  }
  return out as T;
}

const INPUT =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-togt-navy outline-none transition placeholder:text-gray-300 focus:border-togt-blue/50 focus:ring-4 focus:ring-togt-blue/10";
const LABEL = "mb-1.5 block text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gray-400";

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={INPUT} />
      {hint && <span className="mt-1 block text-[0.66rem] text-gray-400">{hint}</span>}
    </label>
  );
}

function Area({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className={`${INPUT} resize-y`} />
      {hint && <span className="mt-1 block text-[0.66rem] text-gray-400">{hint}</span>}
    </label>
  );
}

/** One item per line — used for bullets, badges, features and paragraphs. */
function Lines({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Area
      label={label}
      value={value.join("\n")}
      onChange={(text) => onChange(text.split("\n"))}
      rows={rows}
      hint={hint ?? "One item per line."}
    />
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
        checked ? "border-green-200 bg-green-50 text-green-700" : "border-gray-200 bg-gray-50 text-gray-500"
      }`}
    >
      {label}
      <span
        className={`relative h-5 w-9 rounded-full transition ${checked ? "bg-green-500" : "bg-gray-300"}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    setBusy(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await apiUpload<{ url: string }>("/uploads?folder=group-site", formData);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className={LABEL}>{label}</span>
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://… or /images/…"
          className={INPUT}
        />
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-bold text-togt-navy transition hover:border-togt-blue/40">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          Upload
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      {error && <p className="mt-1 text-[0.68rem] text-red-600">{error}</p>}
      {value ? (
        <div className="mt-2 flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-12 w-16 rounded-md object-cover" />
          <div className="flex items-center gap-1.5 text-[0.68rem] text-gray-400">
            <ImageIcon className="h-3.5 w-3.5" /> Preview
          </div>
          <button type="button" onClick={() => onChange("")} className="ml-auto text-[0.68rem] font-bold text-red-500">
            Clear
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="text-[0.95rem] font-bold text-togt-navy">{title}</h3>
      {description && <p className="mt-1 text-[0.78rem] text-gray-400">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function CtaFields({
  title,
  value,
  onChange,
}: {
  title: string;
  value: { label: string; href: string };
  onChange: (value: { label: string; href: string }) => void;
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
      <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gray-400">{title}</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <input
          value={value.label}
          onChange={(event) => onChange({ ...value, label: event.target.value })}
          placeholder="Button label"
          className={INPUT}
        />
        <input
          value={value.href}
          onChange={(event) => onChange({ ...value, href: event.target.value })}
          placeholder="/contact or https://…"
          className={INPUT}
        />
      </div>
    </div>
  );
}

export function GroupSiteTab() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<TabId>("brand");
  const [content, setContent] = useState<GroupSiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<GroupInquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [savedResult, baselineResult] = await Promise.allSettled([getGroupSite(), getGroupSiteBaseline()]);
    const saved = savedResult.status === "fulfilled" ? savedResult.value.content : null;
    const baseline = baselineResult.status === "fulfilled" ? baselineResult.value : null;

    if (savedResult.status === "fulfilled") setUpdatedAt(savedResult.value.updatedAt);

    if (!saved && !baseline) {
      const reason =
        savedResult.status === "rejected" && savedResult.reason instanceof ApiError
          ? savedResult.reason.message
          : "Could not reach the umbrella site or load saved content.";
      setError(reason);
      setLoading(false);
      return;
    }

    const merged = baseline ? (saved ? deepMerge(baseline, saved) : baseline) : (saved as GroupSiteContent);
    setContent(merged);
    setDirty(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const loadInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    try {
      setInquiries(await listGroupInquiries());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load inquiries.");
    } finally {
      setInquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "inquiries" && inquiries.length === 0) void loadInquiries();
  }, [tab, inquiries.length, loadInquiries]);

  const patch = (mutator: (draft: GroupSiteContent) => void) => {
    setContent((previous) => {
      if (!previous) return previous;
      const next = structuredClone(previous);
      mutator(next);
      return next;
    });
    setDirty(true);
  };

  const save = async () => {
    if (!content) return;
    setSaving(true);
    setError("");
    try {
      const result = await saveGroupSite(content);
      setUpdatedAt(result.updatedAt);
      setDirty(false);
      showToast({
        title: "Umbrella site updated",
        message: "togttrading.com will show the changes within about 30 seconds.",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not save the group site content.";
      setError(message);
      showToast({ title: "Save failed", message });
    } finally {
      setSaving(false);
    }
  };

  const changeInquiry = async (id: string, status: string) => {
    try {
      const updated = await updateGroupInquiry(id, status);
      setInquiries((items) => items.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      showToast({ title: "Update failed", message: err instanceof ApiError ? err.message : "Try again." });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500">
        <Loader2 className="h-4 w-4 animate-spin text-togt-blue" /> Loading the umbrella site content…
      </div>
    );
  }

  if (!content) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 text-red-500" />
          <div>
            <p className="font-bold text-red-700">Could not load the umbrella site content</p>
            <p className="mt-1 text-sm text-red-600">{error || "The group site or API is unavailable."}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredInquiries =
    inquiryFilter === "ALL" ? inquiries : inquiries.filter((item) => item.status === inquiryFilter);
  const newCount = inquiries.filter((item) => item.status === "NEW").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-togt-navy">Group Site — togtrading.com</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Edit the umbrella website that promotes TOGT Tour &amp; Travel, Guzo Ethiopia and every other business line.
          </p>
          <p className="mt-2 text-[0.7rem] text-gray-400">
            {updatedAt ? `Last saved ${new Date(updatedAt).toLocaleString()}` : "Using the live site defaults"}
            {dirty && <span className="ml-2 font-bold text-togt-orange">· Unsaved changes</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://togttrading.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-togt-navy transition hover:border-togt-blue/40"
          >
            Open site <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 rounded-full bg-togt-navy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-togt-blue disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`relative rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === item.id ? "bg-togt-navy text-white" : "bg-white text-gray-500 ring-1 ring-gray-200 hover:text-togt-navy"
            }`}
          >
            {item.label}
            {item.id === "inquiries" && newCount > 0 && (
              <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-togt-orange px-1 text-[0.58rem] font-extrabold text-togt-navy">
                {newCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "brand" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Identity" description="The name and voice used across the umbrella site.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company name" value={content.brand.name} onChange={(value) => patch((draft) => (draft.brand.name = value))} />
              <Field label="Legal name" value={content.brand.legalName} onChange={(value) => patch((draft) => (draft.brand.legalName = value))} />
              <Field label="Short name" value={content.brand.shortName} onChange={(value) => patch((draft) => (draft.brand.shortName = value))} />
              <Field label="Tagline" value={content.brand.tagline} onChange={(value) => patch((draft) => (draft.brand.tagline = value))} />
            </div>
            <Area label="Group introduction" value={content.brand.intro} rows={4} onChange={(value) => patch((draft) => (draft.brand.intro = value))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Logo text" value={content.brand.logoText} onChange={(value) => patch((draft) => (draft.brand.logoText = value))} />
              <Field label="Logo subtitle" value={content.brand.logoSub} onChange={(value) => patch((draft) => (draft.brand.logoSub = value))} />
            </div>
            <ImageField label="Custom logo (optional)" value={content.brand.logoSrc} onChange={(value) => patch((draft) => (draft.brand.logoSrc = value))} />
            <Field label="Headquarters" value={content.brand.hq} onChange={(value) => patch((draft) => (draft.brand.hq = value))} />
          </SectionCard>

          <SectionCard title="Top announcement bar" description="A dismissible strip above the navigation.">
            <Toggle
              label="Show announcement bar"
              checked={content.brand.announcement.enabled}
              onChange={(value) => patch((draft) => (draft.brand.announcement.enabled = value))}
            />
            <Area label="Announcement text" value={content.brand.announcement.text} rows={2} onChange={(value) => patch((draft) => (draft.brand.announcement.text = value))} />
            <Field label="Link" value={content.brand.announcement.href} onChange={(value) => patch((draft) => (draft.brand.announcement.href = value))} />
          </SectionCard>
        </div>
      )}

      {tab === "hero" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Headline" description="The first screen on togtrading.com.">
            <Field label="Eyebrow" value={content.hero.eyebrow} onChange={(value) => patch((draft) => (draft.hero.eyebrow = value))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First line" value={content.hero.titleTop} onChange={(value) => patch((draft) => (draft.hero.titleTop = value))} />
              <Field label="Accent line" value={content.hero.titleAccent} onChange={(value) => patch((draft) => (draft.hero.titleAccent = value))} />
            </div>
            <Area label="Subtitle" value={content.hero.subtitle} rows={4} onChange={(value) => patch((draft) => (draft.hero.subtitle = value))} />
            <Lines label="Rotating words" value={content.hero.rotating} rows={4} onChange={(value) => patch((draft) => (draft.hero.rotating = value))} />
            <Lines label="Trust badges" value={content.hero.badges} rows={3} onChange={(value) => patch((draft) => (draft.hero.badges = value))} />
          </SectionCard>

          <SectionCard title="Calls to action & background" description="Where the hero sends visitors.">
            <CtaFields title="Primary button" value={content.hero.primaryCta} onChange={(value) => patch((draft) => (draft.hero.primaryCta = value))} />
            <CtaFields title="Secondary button" value={content.hero.secondaryCta} onChange={(value) => patch((draft) => (draft.hero.secondaryCta = value))} />
            <ImageField label="Background image (optional)" value={content.hero.backgroundImage} onChange={(value) => patch((draft) => (draft.hero.backgroundImage = value))} />
            <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
              <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gray-400">Hero metrics</p>
              <div className="mt-2 space-y-2">
                {content.metrics.map((metric, index) => (
                  <div key={index} className="grid grid-cols-[110px_1fr_auto] gap-2">
                    <input
                      value={metric.value}
                      onChange={(event) => patch((draft) => (draft.metrics[index].value = event.target.value))}
                      className={INPUT}
                      placeholder="08"
                    />
                    <input
                      value={metric.label}
                      onChange={(event) => patch((draft) => (draft.metrics[index].label = event.target.value))}
                      className={INPUT}
                      placeholder="Business lines"
                    />
                    <button
                      type="button"
                      onClick={() => patch((draft) => draft.metrics.splice(index, 1))}
                      className="rounded-xl px-2 text-gray-300 transition hover:text-red-500"
                      aria-label="Remove metric"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => patch((draft) => draft.metrics.push({ value: "00", label: "New metric" }))}
                  className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-togt-blue"
                >
                  <Plus className="h-3.5 w-3.5" /> Add metric
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {tab === "travel" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Flagship travel panel" description="The main promotion for travel.togttrading.com.">
            <Field label="Badge" value={content.flagship.badge} onChange={(value) => patch((draft) => (draft.flagship.badge = value))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" value={content.flagship.title} onChange={(value) => patch((draft) => (draft.flagship.title = value))} />
              <Field label="Subtitle" value={content.flagship.subtitle} onChange={(value) => patch((draft) => (draft.flagship.subtitle = value))} />
            </div>
            <Area label="Description" value={content.flagship.description} rows={4} onChange={(value) => patch((draft) => (draft.flagship.description = value))} />
            <Lines label="Highlights" value={content.flagship.bullets} rows={4} onChange={(value) => patch((draft) => (draft.flagship.bullets = value))} />
          </SectionCard>
          <SectionCard title="Media & buttons" description="Keep the travel link pointing at the live site.">
            <ImageField label="Image" value={content.flagship.image} onChange={(value) => patch((draft) => (draft.flagship.image = value))} />
            <Field label="Image alt text" value={content.flagship.imageAlt} onChange={(value) => patch((draft) => (draft.flagship.imageAlt = value))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Stat value" value={content.flagship.statValue} onChange={(value) => patch((draft) => (draft.flagship.statValue = value))} />
              <Field label="Stat label" value={content.flagship.statLabel} onChange={(value) => patch((draft) => (draft.flagship.statLabel = value))} />
            </div>
            <CtaFields title="Primary button" value={content.flagship.primaryCta} onChange={(value) => patch((draft) => (draft.flagship.primaryCta = value))} />
            <CtaFields title="Secondary button" value={content.flagship.secondaryCta} onChange={(value) => patch((draft) => (draft.flagship.secondaryCta = value))} />
          </SectionCard>
        </div>
      )}

      {tab === "about" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="About the group" description="The story shown on the homepage and /about.">
            <Field label="Eyebrow" value={content.about.eyebrow} onChange={(value) => patch((draft) => (draft.about.eyebrow = value))} />
            <Field label="Title" value={content.about.title} onChange={(value) => patch((draft) => (draft.about.title = value))} />
            <Lines label="Story paragraphs" value={content.about.paragraphs} rows={8} onChange={(value) => patch((draft) => (draft.about.paragraphs = value))} />
            <ImageField label="Story image" value={content.about.image} onChange={(value) => patch((draft) => (draft.about.image = value))} />
          </SectionCard>

          <div className="space-y-5">
            <SectionCard title="Why TOGT" description="The values strip on the homepage.">
              <Field label="Eyebrow" value={content.valuesHeading.eyebrow} onChange={(value) => patch((draft) => (draft.valuesHeading.eyebrow = value))} />
              <Field label="Title" value={content.valuesHeading.title} onChange={(value) => patch((draft) => (draft.valuesHeading.title = value))} />
              <Area label="Subtitle" value={content.valuesHeading.subtitle} rows={2} onChange={(value) => patch((draft) => (draft.valuesHeading.subtitle = value))} />
              {content.values.map((value, index) => (
                <div key={index} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_130px_auto]">
                    <input value={value.title} onChange={(event) => patch((draft) => (draft.values[index].title = event.target.value))} className={INPUT} placeholder="Value title" />
                    <select value={value.icon} onChange={(event) => patch((draft) => (draft.values[index].icon = event.target.value))} className={INPUT}>
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => patch((draft) => draft.values.splice(index, 1))} className="rounded-xl px-2 text-gray-300 hover:text-red-500" aria-label="Remove value">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    value={value.description}
                    onChange={(event) => patch((draft) => (draft.values[index].description = event.target.value))}
                    rows={2}
                    className={`${INPUT} mt-2 resize-y`}
                    placeholder="Description"
                  />
                </div>
              ))}
              <button type="button" onClick={() => patch((draft) => draft.values.push({ title: "New value", description: "", icon: "sparkles" }))} className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-togt-blue">
                <Plus className="h-3.5 w-3.5" /> Add value
              </button>
            </SectionCard>

            <SectionCard title="Milestones" description="The path shown on /about.">
              {content.about.milestones.map((milestone, index) => (
                <div key={index} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <div className="grid gap-2 sm:grid-cols-[130px_1fr_auto]">
                    <input value={milestone.label} onChange={(event) => patch((draft) => (draft.about.milestones[index].label = event.target.value))} className={INPUT} placeholder="Chapter 01" />
                    <input value={milestone.title} onChange={(event) => patch((draft) => (draft.about.milestones[index].title = event.target.value))} className={INPUT} placeholder="Title" />
                    <button type="button" onClick={() => patch((draft) => draft.about.milestones.splice(index, 1))} className="rounded-xl px-2 text-gray-300 hover:text-red-500" aria-label="Remove milestone">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    value={milestone.description}
                    onChange={(event) => patch((draft) => (draft.about.milestones[index].description = event.target.value))}
                    rows={2}
                    className={`${INPUT} mt-2 resize-y`}
                  />
                </div>
              ))}
              <button type="button" onClick={() => patch((draft) => draft.about.milestones.push({ label: "Chapter", title: "New milestone", description: "" }))} className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-togt-blue">
                <Plus className="h-3.5 w-3.5" /> Add milestone
              </button>
            </SectionCard>
          </div>
        </div>
      )}

      {tab === "businesses" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4">
            <div>
              <p className="text-sm font-bold text-togt-navy">Business divisions</p>
              <p className="text-[0.76rem] text-gray-400">
                Each entry becomes a card on the homepage and a page at /business/slug.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                patch((draft) =>
                  draft.ventures.push({
                    slug: `new-business-${draft.ventures.length + 1}`,
                    name: "New business",
                    category: "Industry",
                    tagline: "A short promise.",
                    description: "What this business offers.",
                    longDescription: "A longer description used on the division page.",
                    icon: "building",
                    accent: "blue",
                    image: "",
                    href: "",
                    external: false,
                    status: "live",
                    ctaLabel: "Contact this division",
                    features: [],
                    highlights: [],
                  }),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-togt-blue px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add business
            </button>
          </div>

          {content.ventures.map((venture, index) => (
            <details key={`${venture.slug}-${index}`} className="group rounded-2xl border border-gray-100 bg-white shadow-sm" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-togt-cream text-xs font-extrabold text-togt-blue">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-togt-navy">{venture.name || "Untitled business"}</p>
                  <p className="text-[0.68rem] text-gray-400">
                    {venture.category} · /business/{venture.slug}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-300 transition group-open:rotate-180" />
              </summary>

              <div className="space-y-4 border-t border-gray-100 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name" value={venture.name} onChange={(value) => patch((draft) => (draft.ventures[index].name = value))} />
                  <Field label="Category" value={venture.category} onChange={(value) => patch((draft) => (draft.ventures[index].category = value))} />
                  <Field label="URL slug" value={venture.slug} onChange={(value) => patch((draft) => (draft.ventures[index].slug = value.replace(/[^a-z0-9-]/gi, "-").toLowerCase()))} hint="Used in /business/<slug>." />
                  <Field label="Tagline" value={venture.tagline} onChange={(value) => patch((draft) => (draft.ventures[index].tagline = value))} />
                </div>

                <Area label="Card description" value={venture.description} rows={2} onChange={(value) => patch((draft) => (draft.ventures[index].description = value))} />
                <Area label="Full description" value={venture.longDescription} rows={4} onChange={(value) => patch((draft) => (draft.ventures[index].longDescription = value))} />

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className={LABEL}>Icon</span>
                    <select value={venture.icon} onChange={(event) => patch((draft) => (draft.ventures[index].icon = event.target.value))} className={INPUT}>
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={LABEL}>Accent</span>
                    <select value={venture.accent} onChange={(event) => patch((draft) => (draft.ventures[index].accent = event.target.value as GroupVenture["accent"]))} className={INPUT}>
                      {ACCENT_OPTIONS.map((accent) => (
                        <option key={accent} value={accent}>
                          {accent}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={LABEL}>Status</span>
                    <select value={venture.status} onChange={(event) => patch((draft) => (draft.ventures[index].status = event.target.value as GroupVenture["status"]))} className={INPUT}>
                      <option value="live">Live</option>
                      <option value="soon">Coming soon</option>
                    </select>
                  </label>
                </div>

                <ImageField label="Image" value={venture.image} onChange={(value) => patch((draft) => (draft.ventures[index].image = value))} />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Link (optional)" value={venture.href} onChange={(value) => patch((draft) => (draft.ventures[index].href = value))} hint="Leave empty to link to the division page." />
                  <Field label="Button label" value={venture.ctaLabel} onChange={(value) => patch((draft) => (draft.ventures[index].ctaLabel = value))} />
                </div>

                <Toggle label="External link (opens the official website)" checked={venture.external} onChange={(value) => patch((draft) => (draft.ventures[index].external = value))} />

                <Lines label="Feature chips" value={venture.features} rows={3} onChange={(value) => patch((draft) => (draft.ventures[index].features = value))} />
                <Lines label="Highlights (title | description)" value={venture.highlights.map((item) => `${item.title} | ${item.description}`)} rows={4} onChange={(value) => patch((draft) => (draft.ventures[index].highlights = value.map((line) => {
                  const [title, ...rest] = line.split("|");
                  return { title: title.trim(), description: rest.join("|").trim() };
                })))} hint="One per line, e.g. Ticketing | IATA-accredited air ticketing." />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Remove ${venture.name} from the group site?`)) {
                        patch((draft) => draft.ventures.splice(index, 1));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove business
                  </button>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}

      {tab === "sectors" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Sectors we trade" description="Shown in the scrolling dark strip.">
            {content.sectors.map((sector, index) => (
              <div key={index} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_130px_auto]">
                  <input value={sector.name} onChange={(event) => patch((draft) => (draft.sectors[index].name = event.target.value))} className={INPUT} placeholder="Coffee" />
                  <select value={sector.icon} onChange={(event) => patch((draft) => (draft.sectors[index].icon = event.target.value))} className={INPUT}>
                    {ICON_OPTIONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => patch((draft) => draft.sectors.splice(index, 1))} className="rounded-xl px-2 text-gray-300 hover:text-red-500" aria-label="Remove sector">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  value={sector.blurb}
                  onChange={(event) => patch((draft) => (draft.sectors[index].blurb = event.target.value))}
                  className={`${INPUT} mt-2`}
                  placeholder="Short description"
                />
              </div>
            ))}
            <button type="button" onClick={() => patch((draft) => draft.sectors.push({ name: "New sector", icon: "package", blurb: "" }))} className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-togt-blue">
              <Plus className="h-3.5 w-3.5" /> Add sector
            </button>
          </SectionCard>

          <SectionCard title="Group metrics" description="The numbers under the hero and on /about.">
            {content.metrics.map((metric, index) => (
              <div key={index} className="grid grid-cols-[110px_1fr_auto] gap-2">
                <input value={metric.value} onChange={(event) => patch((draft) => (draft.metrics[index].value = event.target.value))} className={INPUT} placeholder="08" />
                <input value={metric.label} onChange={(event) => patch((draft) => (draft.metrics[index].label = event.target.value))} className={INPUT} placeholder="Business lines" />
                <button type="button" onClick={() => patch((draft) => draft.metrics.splice(index, 1))} className="rounded-xl px-2 text-gray-300 hover:text-red-500" aria-label="Remove metric">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => patch((draft) => draft.metrics.push({ value: "00", label: "New metric" }))} className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-togt-blue">
              <Plus className="h-3.5 w-3.5" /> Add metric
            </button>
          </SectionCard>
        </div>
      )}

      {tab === "contact" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Contact details" description="Used in the footer and on /contact.">
            <Field label="Email" value={content.contact.email} onChange={(value) => patch((draft) => (draft.contact.email = value))} />
            <Lines
              label="Phone numbers (label | href)"
              value={content.contact.phones.map((phone) => `${phone.label} | ${phone.href}`)}
              rows={3}
              onChange={(value) =>
                patch((draft) => {
                  draft.contact.phones = value.map((line) => {
                    const [label, ...rest] = line.split("|");
                    const text = label.trim();
                    const href = rest.join("|").trim() || `tel:${text.replace(/[^+\d]/g, "")}`;
                    return { label: text, href };
                  });
                })
              }
              hint="One per line, e.g. +251 99 797 9741 | tel:+251997979741"
            />
            <Area label="Address" value={content.contact.address} rows={2} onChange={(value) => patch((draft) => (draft.contact.address = value))} />
            <Field label="Google Maps link" value={content.contact.mapUrl} onChange={(value) => patch((draft) => (draft.contact.mapUrl = value))} />
            <Field label="Opening hours" value={content.contact.hours} onChange={(value) => patch((draft) => (draft.contact.hours = value))} />
          </SectionCard>

          <div className="space-y-5">
            <SectionCard title="Social links" description="Leave a field empty to hide that network.">
              {(["instagram", "tiktok", "telegram", "facebook", "linkedin", "youtube"] as const).map((network) => (
                <Field key={network} label={network} value={content.contact.socials[network]} onChange={(value) => patch((draft) => (draft.contact.socials[network] = value))} />
              ))}
            </SectionCard>

            <SectionCard title="Final call to action" description="The dark panel before the footer.">
              <Field label="Eyebrow" value={content.cta.eyebrow} onChange={(value) => patch((draft) => (draft.cta.eyebrow = value))} />
              <Field label="Title" value={content.cta.title} onChange={(value) => patch((draft) => (draft.cta.title = value))} />
              <Area label="Subtitle" value={content.cta.subtitle} rows={3} onChange={(value) => patch((draft) => (draft.cta.subtitle = value))} />
              <CtaFields title="Primary button" value={content.cta.primary} onChange={(value) => patch((draft) => (draft.cta.primary = value))} />
              <CtaFields title="Secondary button" value={content.cta.secondary} onChange={(value) => patch((draft) => (draft.cta.secondary = value))} />
            </SectionCard>

            <SectionCard title="SEO & footer" description="Search title, description and footer note.">
              <Field label="SEO title" value={content.seo.title} onChange={(value) => patch((draft) => (draft.seo.title = value))} />
              <Area label="SEO description" value={content.seo.description} rows={3} onChange={(value) => patch((draft) => (draft.seo.description = value))} />
              <Lines label="Keywords" value={content.seo.keywords} rows={3} onChange={(value) => patch((draft) => (draft.seo.keywords = value))} />
              <Area label="Footer blurb" value={content.footer.blurb} rows={2} onChange={(value) => patch((draft) => (draft.footer.blurb = value))} />
              <Field label="Footer legal note" value={content.footer.note} onChange={(value) => patch((draft) => (draft.footer.note = value))} />
            </SectionCard>
          </div>
        </div>
      )}

      {tab === "inquiries" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-togt-navy">
                <Inbox className="h-4 w-4 text-togt-blue" /> Umbrella site inquiries
              </p>
              <p className="text-[0.76rem] text-gray-400">
                Leads submitted through togtrading.com. {newCount} new.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {["ALL", "NEW", "IN_PROGRESS", "CLOSED"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setInquiryFilter(filter)}
                  className={`rounded-full px-3 py-1.5 text-[0.66rem] font-bold transition ${
                    inquiryFilter === filter ? "bg-togt-navy text-white" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {filter.replace("_", " ")}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadInquiries()}
                className="grid h-8 w-8 place-items-center rounded-full border border-gray-200 text-gray-500 transition hover:text-togt-blue"
                aria-label="Refresh inquiries"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${inquiriesLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {inquiriesLoading && inquiries.length === 0 && (
            <p className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading inquiries…
            </p>
          )}

          {!inquiriesLoading && filteredInquiries.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
              <Inbox className="mx-auto h-8 w-8 text-gray-200" />
              <p className="mt-3 text-sm font-bold text-togt-navy">No inquiries yet</p>
              <p className="mt-1 text-[0.78rem] text-gray-400">New messages from togtrading.com will appear here.</p>
            </div>
          )}

          {filteredInquiries.map((inquiry) => (
            <div key={inquiry.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-togt-navy">{inquiry.name}</p>
                  <p className="mt-0.5 text-[0.72rem] text-gray-400">
                    {[inquiry.company, inquiry.division, inquiry.source].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[0.66rem] text-gray-400">{new Date(inquiry.createdAt).toLocaleString()}</span>
                  <select
                    value={inquiry.status}
                    onChange={(event) => void changeInquiry(inquiry.id, event.target.value)}
                    className={`rounded-full border-0 px-3 py-1.5 text-[0.66rem] font-bold outline-none ${
                      inquiry.status === "NEW"
                        ? "bg-togt-orange/15 text-[#a86500]"
                        : inquiry.status === "IN_PROGRESS"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-gray-50 p-3 text-[0.84rem] leading-relaxed text-togt-navy/75">
                {inquiry.message}
              </p>

              <div className="mt-3 flex flex-wrap gap-3 text-[0.72rem]">
                {inquiry.email && (
                  <a href={`mailto:${inquiry.email}`} className="font-bold text-togt-blue hover:underline">
                    {inquiry.email}
                  </a>
                )}
                {inquiry.phone && (
                  <a href={`tel:${inquiry.phone}`} className="font-bold text-togt-blue hover:underline">
                    {inquiry.phone}
                  </a>
                )}
                {inquiry.status === "CLOSED" && (
                  <span className="inline-flex items-center gap-1 text-green-600">
                    <Check className="h-3 w-3" /> Closed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {dirty && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-togt-orange/30 bg-white/95 px-5 py-3 shadow-luxe-sm backdrop-blur">
          <p className="text-xs font-bold text-togt-navy">You have unsaved changes.</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void load()} className="rounded-full px-4 py-2 text-xs font-bold text-gray-500 hover:text-togt-navy">
              Discard
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-togt-orange px-4 py-2 text-xs font-extrabold text-togt-navy disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
