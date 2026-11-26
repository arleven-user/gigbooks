import Link from "next/link";
import { nearbyCities, type City } from "@/lib/cities";
import { CATEGORIES, CATEGORY_META, SITE } from "@/lib/constants";
import { dateRange } from "@/lib/format";
import { getEvents } from "@/lib/server";
import type { EventItem } from "@/lib/types";
import EventCard from "./EventCard";
import HeroCarousel from "./HeroCarousel";
import Icon from "./Icon";
import JsonLd from "./JsonLd";
import Rail from "./Rail";

const plural = (c: string) => (c === "DJ Night" ? "DJ nights" : c === "Concert" ? "Concerts" : c === "Comedy" ? "Comedy shows" : c === "Festival" ? "Festivals" : `${c} performances`);

/** Home page for a city (or for all of India when `city` is null). Rendered on the server. */
export default async function CityHome({ city, cities }: { city: City | null; cities: City[] }) {
  const where = city ? { city: city.name } : {};
  const [featured, thisWeek, upcoming] = await Promise.all([
    getEvents({ ...where, sort: "popular", limit: 5 }),
    getEvents({ ...where, ...dateRange("week"), limit: 12 }),
    getEvents({ ...where, limit: 60 }),
  ]);
  const offline = featured === null;
  const all = upcoming ?? [];
  const byCategory = CATEGORIES.map((c) => ({ c, list: all.filter((e) => e.category === c) })).filter((g) => g.list.length > 0);
  const place = city ? city.name : "India";

  // Nothing on in this city: show the nearest cities that do have events.
  let nearby: { city: City; km: number; events: EventItem[] }[] = [];
  if (city && !offline && all.length === 0) {
    const withEvents = nearbyCities(cities, city).filter((n) => (n.city.eventCount ?? 0) > 0).slice(0, 2);
    nearby = await Promise.all(
      withEvents.map(async (n) => ({ ...n, events: (await getEvents({ city: n.city.name, limit: 10 })) ?? [] }))
    );
  }

  const base = SITE.url;
  const listLd = all.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `Upcoming events in ${place}`,
        itemListElement: all.slice(0, 20).map((e, idx) => ({ "@type": "ListItem", position: idx + 1, url: `${base}/events/${e.id}`, name: e.title })),
      }
    : null;

  return (
    <>
      {listLd && <JsonLd data={listLd} />}
      <h1 className="visually-hidden">Events in {place}: concerts, comedy, DJ nights and festivals</h1>

      {offline ? (
        <div className="notice danger">
          <Icon name="alert" /> We can&apos;t load events right now. Please refresh the page in a moment.
        </div>
      ) : (featured?.length ?? 0) > 0 ? (
        <HeroCarousel events={featured!} />
      ) : null}

      {!offline && all.length === 0 && (
        <section className="empty" style={{ marginTop: 8 }}>
          <Icon name="ticket" size={40} />
          <h3>No events in {place} yet</h3>
          <p>New shows are added every week. {nearby.length > 0 ? "Here's what's on nearby." : "Check back soon."}</p>
          <Link className="btn ghost" href="/for-organizers" style={{ marginTop: 8 }}>Organising a show in {place}?</Link>
        </section>
      )}

      {nearby.map((n) =>
        n.events.length ? (
          <Rail key={n.city.slug} title={`Events in ${n.city.name}`} subtitle={`${Math.round(n.km)} km from ${place}`} seeAllHref={`/explore/${n.city.slug}`}>
            {n.events.map((e) => <EventCard key={e.id} ev={e} />)}
          </Rail>
        ) : null
      )}

      {(thisWeek?.length ?? 0) > 0 && (
        <Rail title={`This week in ${place}`} subtitle="Happening in the next 7 days" seeAllHref={`/events?when=week${city ? `&city=${encodeURIComponent(city.name)}` : ""}`}>
          {thisWeek!.map((e) => <EventCard key={e.id} ev={e} />)}
        </Rail>
      )}

      {all.length > 0 && (
        <section className="rail">
          <div className="rail-head"><div><h2>Browse by category</h2></div></div>
          <div className="category-strip">
            {CATEGORIES.map((c) => (
              <Link key={c} className="category-pill" href={`/events?category=${encodeURIComponent(c)}${city ? `&city=${encodeURIComponent(city.name)}` : ""}`}>
                <span className="tile-icon"><Icon name={CATEGORY_META[c].icon} size={22} /></span>
                <b>{plural(c)}</b>
              </Link>
            ))}
          </div>
        </section>
      )}

      {byCategory.map(({ c, list }) => (
        <Rail key={c} title={`${plural(c)} in ${place}`} seeAllHref={`/events?category=${encodeURIComponent(c)}${city ? `&city=${encodeURIComponent(city.name)}` : ""}`}>
          {list.slice(0, 12).map((e) => <EventCard key={e.id} ev={e} />)}
        </Rail>
      ))}

      <section className="cta-band">
        <div>
          <h2>List your show on {SITE.name}</h2>
          <p>Reach fans in {place}. Free to list, reserved seating, live sales dashboard and gate check-in.</p>
        </div>
        <Link className="btn light large" href="/for-organizers">Start selling <Icon name="arrow-right" size={16} /></Link>
      </section>

      <section className="seo-copy">
        <h2>Book tickets for live events in {place}</h2>
        <p>
          {SITE.name} is the easiest way to find and book {city ? `events in ${city.name}, ${city.state}` : "live events across India"}:
          concerts, stand-up comedy, DJ nights, music festivals and classical performances. Choose your exact seats on a live
          seat map, pay securely and get your e-ticket instantly. You can cancel up to 24 hours before the show.
        </p>
      </section>
    </>
  );
}
