import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CityHome from "@/components/CityHome";
import JsonLd from "@/components/JsonLd";
import { CITY_COOKIE } from "@/lib/cities";
import { SITE } from "@/lib/constants";
import { getCities } from "@/lib/server";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | Book tickets for concerts, comedy shows & live events near you` },
  description:
    "Find concerts, stand-up comedy, DJ nights and festivals in your city. Choose your exact seats and get instant e-tickets on GigPass.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [cities, jar] = await Promise.all([getCities(), cookies()]);
  // Returning visitors go straight to their city, like the city home pages on big ticketing sites.
  const saved = jar.get(CITY_COOKIE)?.value;
  if (saved && cities.some((c) => c.slug === saved)) redirect(`/explore/${saved}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          url: SITE.url,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/events?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <CityHome city={null} cities={cities} />
    </>
  );
}
