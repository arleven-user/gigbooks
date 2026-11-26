import Link from "next/link";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { capacity, minPrice } from "@/lib/seats";
import type { EventItem } from "@/lib/types";
import Poster from "./Poster";

export default function EventCard({ ev }: { ev: EventItem }) {
  const cap = capacity(ev);
  const left = cap - ev.booked.length;
  const badge = left === 0 ? { text: "Sold out", hot: false } : left < cap * 0.2 ? { text: "Selling fast", hot: true } : null;

  return (
    <Link className="event-card" href={`/events/${ev.id}`}>
      <Poster ev={ev}>
        <div className="date-badge">
          {fmtDate(ev.date, { month: "short" }).toUpperCase()}
          <b>{fmtDate(ev.date, { day: "numeric" })}</b>
          {fmtDate(ev.date, { weekday: "short" }).toUpperCase()}
        </div>
        {badge && <span className={`card-badge ${badge.hot ? "hot" : ""}`}>{badge.text}</span>}
      </Poster>
      <div className="event-card-body">
        <h3>{ev.title}</h3>
        <p className="meta">{ev.venue}, {ev.city}</p>
        <p className="meta">{fmtDate(ev.date, { weekday: "short", day: "numeric", month: "short" })} · {fmtTime(ev.time)}</p>
        <p className="price">{inr(minPrice(ev))} <span>onwards</span></p>
      </div>
    </Link>
  );
}
