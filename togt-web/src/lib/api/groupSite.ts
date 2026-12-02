import { api } from "./client";

export type GroupCtaLink = { label: string; href: string };

export type GroupVenture = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  longDescription: string;
  icon: string;
  accent: "blue" | "orange" | "gold" | "navy" | "green";
  image: string;
  href: string;
  external: boolean;
  status: "live" | "soon";
  ctaLabel: string;
  features: string[];
  highlights: { title: string; description: string }[];
};

export type GroupSiteContent = {
  version: number;
  brand: {
    name: string;
    legalName: string;
    shortName: string;
    tagline: string;
    intro: string;
    logoText: string;
    logoSub: string;
    logoSrc: string;
    hq: string;
    announcement: { enabled: boolean; text: string; href: string };
  };
  hero: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    rotating: string[];
    subtitle: string;
    primaryCta: GroupCtaLink;
    secondaryCta: GroupCtaLink;
    backgroundImage: string;
    badges: string[];
  };
  flagship: {
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    bullets: string[];
    primaryCta: GroupCtaLink;
    secondaryCta: GroupCtaLink;
    image: string;
    imageAlt: string;
    statValue: string;
    statLabel: string;
  };
  ventures: GroupVenture[];
  sectors: { name: string; icon: string; blurb: string }[];
  values: { title: string; description: string; icon: string }[];
  valuesHeading: { eyebrow: string; title: string; subtitle: string };
  metrics: { value: string; label: string }[];
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    image: string;
    milestones: { label: string; title: string; description: string }[];
  };
  cta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primary: GroupCtaLink;
    secondary: GroupCtaLink;
  };
  contact: {
    email: string;
    phones: { label: string; href: string }[];
    address: string;
    mapUrl: string;
    hours: string;
    socials: {
      facebook: string;
      instagram: string;
      tiktok: string;
      telegram: string;
      linkedin: string;
      youtube: string;
    };
  };
  seo: { title: string; description: string; keywords: string[] };
  footer: { blurb: string; note: string };
};

export type GroupInquiry = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  division: string | null;
  message: string;
  source: string;
  status: "NEW" | "IN_PROGRESS" | "CLOSED" | string;
  createdAt: string;
};

const GROUP_SITE_URL =
  process.env.NEXT_PUBLIC_GROUP_SITE_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3002" : "https://togttrading.com");

/** Saved overrides straight from the travel API (auth required). */
export const getGroupSite = () =>
  api<{ content: GroupSiteContent | null; updatedAt: string | null; updatedBy: string | null }>("/group-site", {
    method: "GET",
  });

/**
 * Fully merged content (defaults + overrides) from the public umbrella site.
 * This is the editing baseline so the form always shows every field, even
 * before the first save.
 */
export async function getGroupSiteBaseline(): Promise<GroupSiteContent> {
  const res = await fetch(`${GROUP_SITE_URL}/api/content`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Group site returned ${res.status}`);
  const data = (await res.json()) as { content: GroupSiteContent };
  if (!data?.content) throw new Error("Group site returned no content");
  return data.content;
}

export const saveGroupSite = (content: GroupSiteContent) =>
  api<{ content: GroupSiteContent; updatedAt: string }>("/group-site", { method: "PUT", json: { content } });

export const listGroupInquiries = () => api<GroupInquiry[]>("/group-site/inquiries");

export const updateGroupInquiry = (id: string, status: string) =>
  api<GroupInquiry>(`/group-site/inquiries/${id}`, { method: "PATCH", json: { status } });

export { GROUP_SITE_URL };
