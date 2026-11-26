"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORIES, categoryPlural } from "@/lib/constants";

/** Category links in the header bar, highlighting the category currently shown on /events. */
export default function CategoryLinks({ cityName }: { cityName: string | null }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const onEvents = pathname === "/events";
  const current = onEvents ? params.get("category") : null;
  const cityQ = cityName ? `&city=${encodeURIComponent(cityName)}` : "";

  return (
    <>
      <Link href={`/events${cityName ? `?city=${encodeURIComponent(cityName)}` : ""}`} className={onEvents && !current ? "active" : ""}>
        All events
      </Link>
      {CATEGORIES.map((c) => (
        <Link key={c} href={`/events?category=${encodeURIComponent(c)}${cityQ}`} className={current === c ? "active" : ""}>
          {c === "Classical" ? "Classical" : categoryPlural(c).replace(" shows", "")}
        </Link>
      ))}
    </>
  );
}

/** Same links without highlighting, used while the URL query is loading. */
export function CategoryLinksFallback() {
  return (
    <>
      <Link href="/events">All events</Link>
      {CATEGORIES.map((c) => (
        <Link key={c} href={`/events?category=${encodeURIComponent(c)}`}>
          {c === "Classical" ? "Classical" : categoryPlural(c).replace(" shows", "")}
        </Link>
      ))}
    </>
  );
}
