import type { Metadata } from "next";
import EventDetail from "@/components/EventDetail";
import JsonLd from "@/components/JsonLd";
import { citySlug } from "@/lib/cities";
import { SITE } from "@/lib/constants";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { capacity, minPrice, soldInTier } from "@/lib/seats";
import { getCity, getEvent } from "@/lib/server";
import type { EventItem } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

const IST = "+05:30";

function endTime(ev: EventItem) {
  const start = new Date(`${ev.date}T${ev.time}:00${IST}`);
  const end = new Date(start.getTime() + (ev.durationMins ?? 120) * 60_000);
  // Format back in IST
  const ist = new Date(end.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 19);
  return `${ist}${IST}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const ev = await getEvent(id);
  // Drafts/unknown events aren't public: keep them out of search results.
  if (!ev) return { title: "Event", robots: { index: false, follow: false } };
  const title = `${ev.title} tickets in ${ev.city}`;
  const description = `${ev.title} by ${ev.artist} at ${ev.venue}, ${ev.city} on ${fmtDate(ev.date)}, ${fmtTime(ev.time)}. Tickets from ${inr(minPrice(ev))}. Pick your seats and book on ${SITE.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `/events/${ev.id}` },
    openGraph: { title, description, url: `/events/${ev.id}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function EventPage({ params }: Params) {
  const { id } = await params;
  const ev = await getEvent(id);
  const city = ev ? await getCity(citySlug(ev.city)) : null;

  const ld = ev
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: ev.title,
        description: ev.description,
        startDate: `${ev.date}T${ev.time}:00${IST}`,
        endDate: endTime(ev),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        url: `${SITE.url}/events/${ev.id}`,
        image: ev.imageUrl ? [ev.imageUrl] : [`${SITE.url}/events/${ev.id}/opengraph-image`],
        location: {
          "@type": "Place",
          name: ev.venue,
          address: { "@type": "PostalAddress", addressLocality: ev.city, addressRegion: city?.state, addressCountry: "IN" },
        },
        performer: { "@type": "PerformingGroup", name: ev.artist },
        organizer: { "@type": "Organization", name: ev.organizerName },
        typicalAgeRange: ev.ageLimit && ev.ageLimit !== "All ages" ? ev.ageLimit : undefined,
        inLanguage: ev.language,
        offers: ev.tiers.map((t) => ({
          "@type": "Offer",
          name: t.name,
          price: t.price,
          priceCurrency: "INR",
          url: `${SITE.url}/events/${ev.id}`,
          availability:
            t.rows * t.perRow - soldInTier(ev, t.id) > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
          validFrom: new Date(ev.createdAt).toISOString(),
        })),
        remainingAttendeeCapacity: capacity(ev) - ev.booked.length,
      }
    : null;

  return (
    <>
      {ld && <JsonLd data={ld} />}
      {ev && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url },
              { "@type": "ListItem", position: 2, name: `Events in ${ev.city}`, item: `${SITE.url}/explore/${citySlug(ev.city)}` },
              { "@type": "ListItem", position: 3, name: ev.title, item: `${SITE.url}/events/${ev.id}` },
            ],
          }}
        />
      )}
      <EventDetail id={id} initial={ev} />
    </>
  );
}
