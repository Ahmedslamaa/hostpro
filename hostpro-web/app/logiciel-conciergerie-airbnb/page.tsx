import type { Metadata } from "next";
import { CONCIERGERIE_PAGE as page } from "@/lib/seo-pages";
import { SeoLanding } from "@/components/seo/SeoLanding";

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: `/${page.slug}` },
  openGraph: { url: `/${page.slug}`, title: `${page.title} — Host Pro`, description: page.description },
};

export default function Page() {
  return <SeoLanding page={page} />;
}
