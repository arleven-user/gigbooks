"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Dropdown from "@/components/Dropdown";
import ErrorState from "@/components/ErrorState";
import EventCard from "@/components/EventCard";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import { api, type EventSort } from "@/lib/api";
import { CATEGORIES, CATEGORY_META, categoryPlural } from "@/lib/constants";
import { DATE_PRESETS, dateRange, plural, type DatePreset } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const PRICE_OPTIONS = [
  { value: "", label: "Any price" },
  { value: "500", label: "Under ₹500" },
  { value: "1000", label: "Under ₹1,000" },
  { value: "2000", label: "Under ₹2,000" },
  { value: "5000", label: "Under ₹5,000" },
];
const SORTS: { value: EventSort; label: string }[] = [
  { value: "date", label: "Date: soonest" },
  { value: "popular", label: "Popularity" },
  { value: "low", label: "Price: low to high" },
  { value: "high", label: "Price: high to low" },
];

function EventsInner() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Filters live in the URL so results can be shared and survive refresh.
  const q = params.get("q") ?? "";
  const city = params.get("city") ?? "All";
  const category = params.get("category") ?? "All";
  const when = (params.get("when") as DatePreset) ?? "any";
  const maxPrice = params.get("maxPrice") ?? "";
  const sort = (params.get("sort") as EventSort) ?? "date";

  const citiesReq = useApi(() => api.cities(), []);
  const allCities = citiesReq.data ?? [];
  // Cities with events first (busiest first), then everything else alphabetically.
  const withEvents = allCities.filter((c) => c.eventCount).sort((a, b) => b.eventCount! - a.eventCount! || a.name.localeCompare(b.name));
  const withoutEvents = allCities.filter((c) => !c.eventCount).sort((a, b) => a.name.localeCompare(b.name));
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);

  const setParam = (key: string, value: string, defaultValue = "") => {
    const next = new URLSearchParams(params.toString());
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  // Debounce typing into the search box.
  useEffect(() => {
    if (search === q) return;
    const t = setTimeout(() => setParam("q", search.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data: events, error, loading, reload } = useApi(
    () =>
      api.listEvents({
        q,
        city,
        category,
        sort,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        ...dateRange(DATE_PRESETS.some((d) => d.id === when) ? when : "any"),
      }),
    [q, city, category, when, maxPrice, sort]
  );

  const activeFilters = [q, city !== "All", category !== "All", when !== "any", maxPrice].filter(Boolean).length;

  return (
    <>
      <header className="page-head">
        <h1>{category !== "All" ? categoryPlural(category) : "All events"}{city !== "All" ? ` in ${city}` : ""}</h1>
        <p>{category !== "All" ? CATEGORY_META[category]?.blurb : "Concerts, comedy, DJ nights, festivals and more."}</p>
      </header>

      <div className="filters-bar">
        <label className="search-field" htmlFor="events-search" style={{ position: "relative", margin: 0 }}>
          <span style={{ position: "absolute", left: 12, top: 12, color: "var(--muted)" }}><Icon name="search" /></span>
          <input
            id="events-search"
            placeholder="Search artists, events or venues"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </label>
        <Dropdown
          id="events-city"
          label="City"
          icon="pin"
          searchable
          searchPlaceholder="Search city"
          value={city}
          onChange={(v) => setParam("city", v, "All")}
          options={[
            { value: "All", label: "All cities" },
            // Keep the current city selectable even before the list has loaded.
            ...(city !== "All" && !allCities.some((c) => c.name === city) ? [{ value: city, label: city }] : []),
            ...withEvents.map((c) => ({ value: c.name, label: c.name, hint: `${c.eventCount}`, group: "Cities with events" })),
            ...withoutEvents.map((c) => ({ value: c.name, label: c.name, group: "Other cities" })),
          ]}
        />
        <Dropdown
          id="events-when"
          label="Date"
          icon="calendar"
          value={when}
          onChange={(v) => setParam("when", v, "any")}
          options={DATE_PRESETS.map((d) => ({ value: d.id, label: d.label }))}
        />
        <Dropdown
          id="events-price"
          label="Price"
          icon="ticket"
          value={maxPrice}
          onChange={(v) => setParam("maxPrice", v)}
          options={PRICE_OPTIONS}
        />
        <Dropdown
          id="events-sort"
          label="Sort by"
          icon="layers"
          value={sort}
          onChange={(v) => setParam("sort", v, "date")}
          options={SORTS}
        />
      </div>

      <div className="chips">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} className={`chip ${category === c ? "active" : ""}`} onClick={() => setParam("category", c, "All")}>
            {c !== "All" && <Icon name={CATEGORY_META[c].icon} size={14} />}
            {c}
          </button>
        ))}
      </div>

      <div className="result-bar">
        <span>{events ? plural(events.length, "event") : "Loading events…"}</span>
        {activeFilters > 0 && (
          <button className="link-btn" onClick={() => router.replace(pathname, { scroll: false })}>
            Clear all filters
          </button>
        )}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !events ? (
        <Loading />
      ) : events && events.length ? (
        <div className="grid" style={loading ? { opacity: 0.6 } : undefined}>
          {events.map((ev) => <EventCard key={ev.id} ev={ev} />)}
        </div>
      ) : (
        <div className="empty">
          <Icon name="search" size={40} />
          <h3>No {category !== "All" ? categoryPlural(category).toLowerCase() : "events"} found{city !== "All" ? ` in ${city}` : ""}</h3>
          <p>{activeFilters ? "Try a different date, city or category." : "No events are on sale right now. Check back soon."}</p>
          {activeFilters > 0 && (
            <div className="actions" style={{ justifyContent: "center", marginTop: 12 }}>
              {city !== "All" && category !== "All" && (
                <button className="btn" onClick={() => setParam("city", "All", "All")}>
                  {categoryPlural(category)} in all cities
                </button>
              )}
              {city !== "All" && category !== "All" && (
                <button className="btn ghost" onClick={() => setParam("category", "All", "All")}>
                  All events in {city}
                </button>
              )}
              <button className="btn ghost" onClick={() => router.replace(pathname, { scroll: false })}>
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EventsInner />
    </Suspense>
  );
}
