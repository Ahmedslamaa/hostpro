import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CITY_PAGES } from "@/lib/seo-pages";
import { SeoLanding } from "@/components/seo/SeoLanding";

export const dynamicParams = false;

export function generateStaticParams() {
  return CITY_PAGES.map((p) => ({ ville: p.slug.split("/")[1] }));
}

const find = (ville: string) => CITY_PAGES.find((p) => p.slug === `logiciel-gestion-locative/${ville}`);

export function generateMetadata({ params }: { params: { ville: string } }): Metadata {
  const page = find(params.ville);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { url: `/${page.slug}`, title: `${page.title} — Host Pro`, description: page.description },
  };
}

export default function Page({ params }: { params: { ville: string } }) {
  const page = find(params.ville);
  if (!page) notFound();
  return <SeoLanding page={page} />;
}
