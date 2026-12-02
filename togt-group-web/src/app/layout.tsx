import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { BackToTop, ScrollProgress } from "@/components/site/scroll";
import { getGroupContent } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://togttrading.com";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getGroupContent();
  const title = content.seo.title || content.brand.name;
  const description = content.seo.description || content.brand.intro;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s · ${content.brand.name}`,
    },
    description,
    keywords: content.seo.keywords,
    applicationName: content.brand.name,
    authors: [{ name: content.brand.name, url: SITE_URL }],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: content.brand.name,
      title,
      description,
      url: SITE_URL,
      locale: "en_ET",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getGroupContent();

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: content.brand.legalName || content.brand.name,
    alternateName: content.brand.name,
    url: SITE_URL,
    slogan: content.brand.tagline,
    description: content.brand.intro,
    email: content.contact.email,
    telephone: content.contact.phones[0]?.label,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.contact.address,
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    sameAs: Object.values(content.contact.socials).filter(Boolean),
    department: content.ventures.map((venture) => ({
      "@type": "Organization",
      name: venture.name,
      description: venture.description,
      ...(venture.href && venture.external ? { url: venture.href } : {}),
    })),
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* App Router loads the stylesheet here; the lint rule targets the pages router. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#0B2436" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-togt-navy focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        <ScrollProgress />
        <SiteHeader brand={content.brand} ventures={content.ventures} />
        <main id="main">{children}</main>
        <SiteFooter content={content} />
        <BackToTop />
      </body>
    </html>
  );
}
