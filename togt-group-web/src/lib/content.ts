/**
 * Content model for the TOGT Trading PLC umbrella site.
 *
 * Every string on the public site comes from this shape. The admin dashboard
 * ("Group Site" tab) edits the same object and persists it through the API;
 * DEFAULT_CONTENT is the offline / first-boot fallback so the site never shows
 * blank sections if the API is unreachable.
 */

export type CtaLink = { label: string; href: string };

export type SocialLinks = {
  facebook: string;
  instagram: string;
  tiktok: string;
  telegram: string;
  linkedin: string;
  youtube: string;
};

export type Brand = {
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

export type Hero = {
  eyebrow: string;
  titleTop: string;
  titleAccent: string;
  rotating: string[];
  subtitle: string;
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  backgroundImage: string;
  badges: string[];
};

export type Flagship = {
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  primaryCta: CtaLink;
  secondaryCta: CtaLink;
  image: string;
  imageAlt: string;
  statValue: string;
  statLabel: string;
};

export type Venture = {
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

export type Sector = { name: string; icon: string; blurb: string };
export type ValueItem = { title: string; description: string; icon: string };
export type Metric = { value: string; label: string };
export type Milestone = { label: string; title: string; description: string };

export type GroupContent = {
  version: number;
  brand: Brand;
  hero: Hero;
  flagship: Flagship;
  ventures: Venture[];
  sectors: Sector[];
  values: ValueItem[];
  valuesHeading: { eyebrow: string; title: string; subtitle: string };
  metrics: Metric[];
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    image: string;
    milestones: Milestone[];
  };
  cta: { eyebrow: string; title: string; subtitle: string; primary: CtaLink; secondary: CtaLink };
  contact: {
    email: string;
    phones: { label: string; href: string }[];
    address: string;
    mapUrl: string;
    hours: string;
    socials: SocialLinks;
  };
  seo: { title: string; description: string; keywords: string[] };
  footer: { blurb: string; note: string };
};

export const DEFAULT_CONTENT: GroupContent = {
  version: 1,
  brand: {
    name: "TOGT Trading PLC",
    legalName: "TOGT Trading Private Limited Company",
    shortName: "TOGT",
    tagline: "One Ethiopian group. Many horizons.",
    intro:
      "TOGT Trading PLC is the parent company behind a growing family of Ethiopian businesses — from IATA-accredited travel and tourism to import & export, textiles and industry.",
    logoText: "TOGT",
    logoSub: "TRADING PLC",
    logoSrc: "",
    hq: "Addis Ababa, Ethiopia",
    announcement: {
      enabled: true,
      text: "TOGT Tour & Travel is IATA-accredited — plan your next journey with confidence.",
      href: "https://travel.togttrading.com",
    },
  },
  hero: {
    eyebrow: "TOGT TRADING PLC · ADDIS ABABA",
    titleTop: "Ethiopian roots.",
    titleAccent: "World-class reach.",
    rotating: ["Travel & Tourism", "Import & Export", "Textile & Garment", "Industry & Trade"],
    subtitle:
      "The parent company behind TOGT Tour & Travel, Guzo Ethiopia and a growing portfolio of trading and manufacturing ventures. We connect Ethiopia to the world — with care, compliance and craft.",
    primaryCta: { label: "Explore TOGT Travel", href: "https://travel.togttrading.com" },
    secondaryCta: { label: "Meet the group", href: "#group" },
    backgroundImage: "",
    badges: ["IATA-accredited travel", "Addis Ababa HQ", "Global partners"],
  },
  flagship: {
    badge: "FLAGSHIP DIVISION",
    title: "TOGT Tour & Travel",
    subtitle: "Ethiopia's journey makers.",
    description:
      "IATA-accredited ticketing, Umrah packages, domestic and inbound tours, visa processing and travel consulting — designed around real Ethiopian travellers and the guests who visit us.",
    bullets: [
      "IATA-accredited ticketing & BSP",
      "Umrah, Hajj and group travel",
      "Domestic and inbound Ethiopia tours",
      "Visa processing and travel consulting",
    ],
    primaryCta: { label: "Visit travel.togttrading.com", href: "https://travel.togttrading.com" },
    secondaryCta: { label: "Talk to the travel team", href: "/contact" },
    image: "/images/travel-hero.jpg",
    imageAlt: "TOGT Tour & Travel — Umrah and world travel from Addis Ababa",
    statValue: "IATA",
    statLabel: "Accredited travel arm",
  },
  ventures: [
    {
      slug: "travel",
      name: "TOGT Tour & Travel",
      category: "Travel & Tourism",
      tagline: "Flights, Umrah, tours and visas — end to end.",
      description:
        "Our flagship IATA-accredited travel house: ticketing, Umrah and Hajj journeys, Ethiopia tours, visa processing and corporate travel.",
      longDescription:
        "TOGT Tour & Travel is the group's flagship travel division and one of Ethiopia's trusted travel houses. From IATA BSP ticketing and Umrah packages to domestic expeditions and inbound tourism, the team handles the details that make a journey effortless — flights, hotels, transfers, documentation and on-the-ground support.",
      icon: "plane",
      accent: "blue",
      image: "/images/travel-hero.jpg",
      href: "https://travel.togttrading.com",
      external: true,
      status: "live",
      ctaLabel: "Visit the travel website",
      features: ["IATA BSP ticketing", "Umrah & Hajj packages", "Domestic & inbound tours", "Visa processing"],
      highlights: [
        { title: "Ticketing desk", description: "IATA-accredited air ticketing, refunds and reissues with transparent pricing." },
        { title: "Umrah & Hajj", description: "Economy, VIP and honeymoon packages with hotels near the Haram and Ethiopian-speaking guides." },
        { title: "Ethiopia tours", description: "Historic north, southern cultures, corporate retreats and tailor-made itineraries." },
        { title: "Visas & consulting", description: "Visit, medical and family visa processing plus corporate travel policy support." },
      ],
    },
    {
      slug: "guzo-ethiopia",
      name: "Guzo Ethiopia",
      category: "Tickets & Tourism",
      tagline: "Your journey, curated by Ethiopians.",
      description:
        "Our dedicated ticket and tourism company — built for travellers who want honest advice, fair fares and genuine local knowledge.",
      longDescription:
        "Guzo Ethiopia is the group's ticket and tourism company. \"Guzo\" means journey — and that is exactly what the team delivers: airline tickets, curated Ethiopian experiences and attentive trip planning for families, companies and visitors. Guzo works alongside TOGT Tour & Travel while serving its own community of travellers.",
      icon: "compass",
      accent: "orange",
      image: "/images/guzo-hero.jpg",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Request a Guzo quote",
      features: ["Airline tickets", "Curated Ethiopia trips", "Family & group travel", "Local trip support"],
      highlights: [
        { title: "Tickets", description: "Domestic and international fares with clear, honest pricing." },
        { title: "Tourism", description: "Curated city breaks, heritage routes and nature escapes across Ethiopia." },
        { title: "Groups", description: "Family, school and company trips planned around real schedules." },
        { title: "Support", description: "A local team you can call before, during and after the journey." },
      ],
    },
    {
      slug: "import-export",
      name: "TOGT Import & Export",
      category: "Global Trade",
      tagline: "Ethiopian quality, delivered worldwide.",
      description:
        "Sourcing and exporting Ethiopian commodities while importing the machinery, materials and consumer goods the market needs.",
      longDescription:
        "TOGT Import & Export connects Ethiopian producers with international buyers and brings reliable products into Ethiopia. We focus on documented quality, realistic lead times and long-term supply relationships — from agricultural commodities to equipment and consumer goods.",
      icon: "ship",
      accent: "green",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Discuss a trade enquiry",
      features: ["Commodity sourcing", "Export documentation", "Machinery & materials", "Quality coordination"],
      highlights: [
        { title: "Sourcing", description: "Direct relationships with Ethiopian producers and processors." },
        { title: "Export", description: "Documentation, inspection coordination and shipment planning." },
        { title: "Import", description: "Machinery, spare parts, materials and consumer goods for local businesses." },
        { title: "Compliance", description: "Clear specifications, contracts and traceable communication." },
      ],
    },
    {
      slug: "textile",
      name: "TOGT Textile & Garment",
      category: "Textile Industry",
      tagline: "From Ethiopian hands to global wardrobes.",
      description:
        "Textile and garment capabilities built on Ethiopia's manufacturing talent — fabric, apparel and private-label production.",
      longDescription:
        "Ethiopia's textile and garment sector is one of the country's most exciting industrial stories. TOGT Textile & Garment works with manufacturing partners to support fabric sourcing, apparel production and private-label programmes with an emphasis on consistency, communication and responsible production.",
      icon: "shirt",
      accent: "gold",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Start a textile enquiry",
      features: ["Fabric sourcing", "Apparel production", "Private label", "Export coordination"],
      highlights: [
        { title: "Sourcing", description: "Fabric and trim sourcing matched to your specification and budget." },
        { title: "Production", description: "Apparel programmes coordinated with vetted manufacturing partners." },
        { title: "Private label", description: "Your brand, produced to your samples, labels and packaging." },
        { title: "Delivery", description: "Export documentation and shipment coordination to your market." },
      ],
    },
    {
      slug: "agriculture",
      name: "Agriculture & Coffee",
      category: "Agribusiness",
      tagline: "The origin advantage.",
      description:
        "Ethiopian coffee, oilseeds, pulses and spices — sourced with respect for the farmers and the land behind every harvest.",
      longDescription:
        "Ethiopia is the birthplace of coffee and a powerhouse of oilseeds, pulses and spices. Our agribusiness line works to connect reliable Ethiopian supply with buyers who value origin, quality and consistency — with the documentation and coordination international trade requires.",
      icon: "coffee",
      accent: "green",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Request product details",
      features: ["Coffee", "Oilseeds & pulses", "Spices", "Origin coordination"],
      highlights: [
        { title: "Coffee", description: "Green coffee sourcing with attention to region, grade and cup profile." },
        { title: "Oilseeds & pulses", description: "Sesame, Niger seed, chickpeas and lentils for international buyers." },
        { title: "Spices", description: "Ethiopian spices sourced and prepared to buyer specification." },
        { title: "Traceability", description: "Origin information and coordination from collection to shipment." },
      ],
    },
    {
      slug: "construction",
      name: "Construction & Real Estate",
      category: "Industry",
      tagline: "Building what Ethiopia needs next.",
      description:
        "Construction materials, project support and property ventures for a country in confident expansion.",
      longDescription:
        "Our construction and real estate line supports the built environment around us — sourcing materials, coordinating supply and exploring property ventures. We bring the same discipline that runs our trading operations: clear specifications, realistic schedules and accountable partners.",
      icon: "building",
      accent: "navy",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Talk about a project",
      features: ["Building materials", "Project supply", "Property ventures", "Partner coordination"],
      highlights: [
        { title: "Materials", description: "Sourcing and supply coordination for construction inputs." },
        { title: "Projects", description: "Support for procurement and delivery planning." },
        { title: "Property", description: "Early-stage property and development opportunities." },
        { title: "Partners", description: "Working with vetted contractors and suppliers." },
      ],
    },
    {
      slug: "logistics",
      name: "Logistics & Freight",
      category: "Supply Chain",
      tagline: "Moving goods without the guesswork.",
      description:
        "Freight forwarding, customs coordination and last-mile planning that keep trade moving on schedule.",
      longDescription:
        "Trade only works when goods arrive. Our logistics line coordinates freight, documentation and customs processes so that shipments move predictably from origin to destination — with a single point of contact and clear status updates.",
      icon: "truck",
      accent: "orange",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Plan a shipment",
      features: ["Freight coordination", "Customs support", "Warehousing", "Last-mile planning"],
      highlights: [
        { title: "Freight", description: "Air, sea and road freight coordination through trusted partners." },
        { title: "Customs", description: "Documentation and clearance coordination to reduce surprises." },
        { title: "Storage", description: "Short-term storage and handling arrangements." },
        { title: "Visibility", description: "One contact and clear updates while goods are in motion." },
      ],
    },
    {
      slug: "technology",
      name: "Technology & Consulting",
      category: "Digital & Advisory",
      tagline: "Practical tools for real businesses.",
      description:
        "Digital products, systems and advisory support that help Ethiopian businesses run with more clarity and less friction.",
      longDescription:
        "Our technology and consulting line builds the digital backbone for the group and for partner businesses — from websites and booking systems to operational dashboards and process advice. We favour practical outcomes over buzzwords: tools people actually use, maintained properly.",
      icon: "cpu",
      accent: "blue",
      image: "",
      href: "",
      external: false,
      status: "live",
      ctaLabel: "Discuss a digital project",
      features: ["Web & mobile products", "Booking systems", "Operations dashboards", "Advisory"],
      highlights: [
        { title: "Products", description: "Web and mobile experiences built for real customer journeys." },
        { title: "Systems", description: "Booking, payment and operations tooling that fits the business." },
        { title: "Data", description: "Dashboards and reporting that make decisions easier." },
        { title: "Advisory", description: "Hands-on guidance for digital projects and vendor choices." },
      ],
    },
  ],
  sectors: [
    { name: "Coffee", icon: "coffee", blurb: "Origin-grade Ethiopian coffee" },
    { name: "Oilseeds & Pulses", icon: "leaf", blurb: "Sesame, Niger seed, lentils" },
    { name: "Textiles", icon: "shirt", blurb: "Fabric and apparel programmes" },
    { name: "Garments", icon: "scissors", blurb: "Private-label production" },
    { name: "Construction", icon: "building", blurb: "Materials and project supply" },
    { name: "Machinery", icon: "settings", blurb: "Equipment and spare parts" },
    { name: "Consumer Goods", icon: "package", blurb: "Import and distribution" },
    { name: "Freight", icon: "truck", blurb: "Movement and clearance" },
  ],
  valuesHeading: {
    eyebrow: "WHY TOGT",
    title: "One group. One standard.",
    subtitle:
      "Different businesses, the same operating discipline: say what we will do, do it properly, and keep the client informed.",
  },
  values: [
    {
      title: "Ethiopian at heart",
      description: "We are locally rooted and globally connected — the best of both worlds for partners and travellers.",
      icon: "globe",
    },
    {
      title: "Compliance first",
      description: "Accreditation, documentation and clear contracts protect every side of a transaction.",
      icon: "shield",
    },
    {
      title: "End-to-end",
      description: "From the first enquiry to the final delivery or boarding pass, one team owns the outcome.",
      icon: "route",
    },
    {
      title: "Built for the long term",
      description: "We prefer repeat partners over one-off wins, and relationships over transactions.",
      icon: "handshake",
    },
  ],
  metrics: [
    { value: "01", label: "Group, one standard" },
    { value: "08", label: "Business lines" },
    { value: "02", label: "Travel brands" },
    { value: "IATA", label: "Accredited travel arm" },
  ],
  about: {
    eyebrow: "Our story",
    title: "A group built on journeys.",
    paragraphs: [
      "TOGT Trading PLC began with a simple belief: Ethiopians deserve travel services that are honest, well organised and genuinely cared for. That belief became TOGT Tour & Travel — an IATA-accredited agency serving thousands of journeys.",
      "As the travel business grew, so did the opportunity to serve clients beyond the airport. Today the group includes Guzo Ethiopia, a dedicated ticket and tourism company, alongside import & export, textile, agricultural and industrial ventures.",
      "The businesses are different, but the operating idea is the same: understand the client, document the work, deliver what was promised, and stay reachable afterwards.",
    ],
    image: "/images/travel-hero.jpg",
    milestones: [
      {
        label: "Chapter 01",
        title: "A travel house is born",
        description:
          "TOGT Tour & Travel opens its doors in Addis Ababa, built around IATA-accredited ticketing and personal service.",
      },
      {
        label: "Chapter 02",
        title: "Journeys multiply",
        description:
          "Umrah, domestic tours, inbound tourism and visa services join the desk — and Guzo Ethiopia is created for tickets and tourism.",
      },
      {
        label: "Chapter 03",
        title: "Beyond travel",
        description:
          "The group extends into import & export, textile and garment, agriculture, construction, logistics and technology.",
      },
      {
        label: "Next",
        title: "One group, wider horizons",
        description:
          "New ventures are added carefully, each with the same standard of documentation, delivery and client care.",
      },
    ],
  },
  cta: {
    eyebrow: "LET'S TALK",
    title: "A partner for travel, trade and beyond.",
    subtitle:
      "Tell us what you need. We will route your enquiry to the right division and come back with a clear next step.",
    primary: { label: "Start a conversation", href: "/contact" },
    secondary: { label: "Explore TOGT Travel", href: "https://travel.togttrading.com" },
  },
  contact: {
    email: "info@togttrading.com",
    phones: [
      { label: "+251 99 797 9741", href: "tel:+251997979741" },
      { label: "+251 99 797 9740", href: "tel:+251997979740" },
    ],
    address: "Jemo 1, Front of AK Building, 3rd Floor, Addis Ababa, Ethiopia",
    mapUrl: "https://maps.app.goo.gl/1QFBkEZMVwwjG6Aj9",
    hours: "Monday – Saturday · 8:30 AM – 6:00 PM (EAT)",
    socials: {
      facebook: "",
      instagram: "https://www.instagram.com/togt_tourandtravel",
      tiktok: "https://www.tiktok.com/@islamic.dawa.official11",
      telegram: "https://t.me/Togttourandtravel",
      linkedin: "",
      youtube: "",
    },
  },
  seo: {
    title: "TOGT Trading PLC — Travel, Import & Export, Textile | Ethiopia",
    description:
      "TOGT Trading PLC is an Ethiopian group behind TOGT Tour & Travel, Guzo Ethiopia, import & export, textile and industrial ventures. One group, one standard.",
    keywords: [
      "TOGT Trading PLC",
      "Ethiopian trading company",
      "import export Ethiopia",
      "textile Ethiopia",
      "TOGT Tour and Travel",
      "Guzo Ethiopia",
      "travel agency Addis Ababa",
    ],
  },
  footer: {
    blurb:
      "An Ethiopian group building trusted travel, trade and industrial businesses — and connecting them to the world.",
    note: "TOGT Trading PLC · Addis Ababa, Ethiopia",
  },
};

/** Merge API content over the defaults without losing newly added fields. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mergeContent<T>(base: T, patch: unknown): T {
  if (!isPlainObject(patch)) return base;
  if (!isPlainObject(base)) return (patch as T) ?? base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const current = (base as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      // Admin arrays are authoritative (an emptied list stays empty).
      out[key] = value;
    } else if (isPlainObject(value) && isPlainObject(current)) {
      out[key] = mergeContent(current, value);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as T;
}

const API_BASE =
  process.env.GROUP_API_URL ||
  process.env.NEXT_PUBLIC_GROUP_API_URL ||
  "http://localhost:3001";

/**
 * Server-side content fetch. Tries the internal Docker API first, then the
 * public travel API, then falls back to bundled defaults. Revalidates every
 * 30s so admin edits appear quickly without hiding the site when the API is
 * briefly unavailable.
 */
export async function getGroupContent(): Promise<GroupContent> {
  const urls = [`${API_BASE}/api/group-site/public`];
  if (API_BASE !== "https://travel.togttrading.com") {
    urls.push("https://travel.togttrading.com/api/group-site/public");
  }
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { content?: unknown } | unknown;
      const content = isPlainObject(data) && "content" in data ? data.content : data;
      return mergeContent(DEFAULT_CONTENT, content);
    } catch {
      // Try the next source.
    }
  }
  return DEFAULT_CONTENT;
}

export function getVenture(content: GroupContent, slug: string): Venture | undefined {
  return content.ventures.find((venture) => venture.slug === slug);
}

/** Block javascript:/data: links that could arrive through pasted admin content. */
export function safeHref(href: string | undefined, fallback = "#"): string {
  const value = (href ?? "").trim();
  if (!value) return fallback;
  if (value.startsWith("/") || value.startsWith("#")) return value;
  if (/^https?:\/\//i.test(value) || /^(mailto|tel):/i.test(value)) return value;
  return fallback;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
