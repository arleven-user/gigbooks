"use client";

import Link from "next/link";
import { useState } from "react";
import BookingBadge from "@/components/BookingBadge";
import ErrorState from "@/components/ErrorState";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import Poster from "@/components/Poster";
import RequireRole from "@/components/RequireRole";
import { api } from "@/lib/api";
import { fmtDate, fmtTime, inr, isoDate, plural } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type Tab = "upcoming" | "past" | "cancelled";


function MyTickets() {
  const { data: mine, error, loading, reload } = useApi(() => api.myBookings(), []);
  const [tab, setTab] = useState<Tab>("upcoming");

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !mine) return <Loading />;

  const today = isoDate();
  const groups: Record<Tab, Booking[]> = {
    upcoming: mine.filter((b) => b.status !== "cancelled" && b.event.date >= today),
    past: mine.filter((b) => b.status !== "cancelled" && b.event.date < today),
    cancelled: mine.filter((b) => b.status === "cancelled"),
  };
  const list = groups[tab];

  return (
    <>
      <header className="page-head">
        <h1>My tickets</h1>
        <p>{plural(mine.length, "booking")} in total</p>
      </header>

      <div className="tabs-row" role="tablist">
        {(["upcoming", "past", "cancelled"] as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}<span>{groups[t].length}</span>
          </button>
        ))}
      </div>

      {list.length ? (
        list.map((b) => {
          const ev = b.event;
          return (
            <Link className="booking-item" href={`/tickets/${b.id}`} key={b.id}>
              <Poster ev={ev} />
              <div className="grow">
                <h4>{ev.title} <BookingBadge b={b} /></h4>
                <div className="muted small">
                  {fmtDate(ev.date)} · {fmtTime(ev.time)} · {ev.venue}, {ev.city}
                </div>
                <div className="small" style={{ marginTop: 4 }}>
                  {plural(b.seats.length, "ticket")}: {b.seats.map((s) => `${s.tier} ${s.label}`).join(", ")}
                </div>
              </div>
              <div className="right">
                <b>{inr(b.total)}</b>
                <span className="muted small">{b.id}</span>
              </div>
            </Link>
          );
        })
      ) : (
        <div className="empty">
          <Icon name="ticket" size={40} />
          <h3>{tab === "upcoming" ? "No upcoming shows" : tab === "past" ? "No past shows yet" : "No cancelled bookings"}</h3>
          {tab === "upcoming" && (
            <>
              <p>When you book tickets, they&apos;ll appear here.</p>
              <Link className="btn" href="/events" style={{ marginTop: 12 }}>Explore events</Link>
            </>
          )}
        </div>
      )}
    </>
  );
}

export default function TicketsPage() {
  return (
    <RequireRole role="fan">
      <MyTickets />
    </RequireRole>
  );
}
