import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityHome from "@/components/CityHome";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/constants";
import { getCities, getCity } from "@/lib/server";

type Params = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city: slug } = await params;
  const city = await getCity(slug);
  if (!city) return { title: "City not found", robots: { index: false } };
  const title = `Events in ${city.name}: Concerts, Comedy Shows & Live Events`;
  const description = `Book tickets for upcoming concerts, stand-up comedy, DJ nights and festivals in ${city.name}, ${city.state}. Pick your seats and get instant e-tickets on ${SITE.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/explore/${city.slug}` },
    openGraph: { title: `${title} | ${SITE.name}`, description, url: `/explore/${city.slug}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ExploreCityPage({ params }: Params) {
  const { city: slug } = await params;
  const [city, cities] = await Promise.all([getCity(slug), getCities()]);
  if (!city) {
    // Unknown slug (or the API is down and we have no list): don't pretend the page exists.
    if (cities.length) notFound();
    return <CityHome city={null} cities={[]} />;
  }
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url },
            { "@type": "ListItem", position: 2, name: `Events in ${city.name}`, item: `${SITE.url}/explore/${city.slug}` },
          ],
        }}
      />
      <CityHome city={city} cities={cities} />
    </>
  );
}
