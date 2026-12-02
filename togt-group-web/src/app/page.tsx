import type { Metadata } from "next";
import { Hero } from "@/components/site/hero";
import { GroupIntro } from "@/components/site/group-intro";
import { FlagshipSection } from "@/components/site/flagship-section";
import { GuzoSection } from "@/components/site/guzo-section";
import { VenturesGrid } from "@/components/site/ventures-grid";
import { SectorsSection } from "@/components/site/sectors-section";
import { ValuesSection } from "@/components/site/values-section";
import { CtaSection } from "@/components/site/cta-section";
import { getGroupContent } from "@/lib/content";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getGroupContent();
  return {
    title: content.seo.title,
    description: content.seo.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const content = await getGroupContent();
  const guzo = content.ventures.find((venture) => venture.slug === "guzo-ethiopia");

  return (
    <>
      <Hero hero={content.hero} metrics={content.metrics} />
      <GroupIntro content={content} />
      <FlagshipSection flagship={content.flagship} />
      {guzo && <GuzoSection venture={guzo} />}
      <VenturesGrid ventures={content.ventures} />
      <SectorsSection sectors={content.sectors} />
      <ValuesSection content={content} />
      <CtaSection content={content} />
    </>
  );
}
