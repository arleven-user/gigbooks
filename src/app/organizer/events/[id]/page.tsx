"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import BookingBadge from "@/components/BookingBadge";
import ErrorState from "@/components/ErrorState";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import RequireRole from "@/components/RequireRole";
import { api, ApiError } from "@/lib/api";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { capacity, grossSales, soldInTier } from "@/lib/seats";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

function OrganizerEvent() {
  const { id } = useParams<{ id: string }>();
  const { user, toast } = useStore();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const evReq = useApi(() => api.getEvent(id), [id]);
  const bookingsReq = useApi(() => api.eventBookings(id), [id]);

  const error = evReq.error ?? bookingsReq.error;
  if (error) return <ErrorState error={error} onRetry={() => { evReq.reload(); bookingsReq.reload(); }} backHref="/organizer" backLabel="Back to dashboard" />;
  const ev = evReq.data;
  const bookings = bookingsReq.data;
  if (!ev || !bookings) return <Loading />;
  if (ev.organizerId !== user?.id) {
    return <ErrorState error={new ApiError(404, "Event not found.")} backHref="/organizer" backLabel="Back to dashboard" />;
  }

  const q = query.trim().toLowerCase();
  const shown = q ? bookings.filter((b) => [b.id, b.name, b.email, b.phone].join(" ").toLowerCase().includes(q)) : bookings;
  const active = bookings.filter((b) => b.status !== "cancelled");
  const online = active.reduce((a, b) => a + b.subtotal, 0);
  const admitted = active.filter((b) => b.checkedInAt).length;
  const cap = capacity(ev);
  const pct = cap ? Math.round((ev.booked.length / cap) * 100) : 0;

  const onToggle = async () => {
    setBusy(true);
    try {
      const updated = await api.setEventStatus(ev.id, ev.status === "live" ? "draft" : "live");
      evReq.setData(updated);
      toast(updated.status === "live" ? "Event is now live!" : "Event moved to draft");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't update the event");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link className="back" href="/organizer"><Icon name="arrow-left" size={16} /> Dashboard</Link>
      <div className="section-title" style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2>
            {ev.title}{" "}
            <span className={`status ${ev.status}`} style={{ verticalAlign: "middle" }}>
              {ev.status === "live" ? "● Live" : "Draft"}
            </span>
          </h2>
          <div className="muted" style={{ marginTop: 4 }}>
            {fmtDate(ev.date)} · {fmtTime(ev.time)} · {ev.venue}, {ev.city}
          </div>
        </div>
        <div className="actions">
          <Link className="btn ghost" href={`/events/${ev.id}`}>Preview page</Link>
          <button className="btn ghost" onClick={onToggle} disabled={busy}>{ev.status === "live" ? "Unpublish" : "Go live"}</button>
          <Link className="btn" href={`/organizer/events/${ev.id}/edit`}>Edit</Link>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 20 }}>
        <div className="stat">
          <div className="label">Seats sold</div>
          <div className="value">{ev.booked.length}/{cap}</div>
          <div className="progress" style={{ width: "100%", marginTop: 8 }}><span style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="stat">
          <div className="label">Gross sales</div>
          <div className="value">{inr(grossSales(ev))}</div>
          <div className="muted" style={{ fontSize: 12 }}>all sold seats</div>
        </div>
        <div className="stat">
          <div className="label">Online revenue</div>
          <div className="value">{inr(online)}</div>
          <div className="muted" style={{ fontSize: 12 }}>from {active.length} order(s) · {admitted} checked in</div>
        </div>
      </div>

      <div className="section-title"><h2>Sales by tier</h2></div>
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead><tr><th>Tier</th><th>Price</th><th>Sold</th><th>Available</th><th>Revenue</th></tr></thead>
          <tbody>
            {ev.tiers.map((t) => {
              const total = t.rows * t.perRow;
              const sold = soldInTier(ev, t.id);
              return (
                <tr key={t.id}>
                  <td><b>{t.name}</b></td>
                  <td>{inr(t.price)}</td>
                  <td>{sold}</td>
                  <td>{total - sold}</td>
                  <td>{inr(sold * t.price)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="section-title" style={{ flexWrap: "wrap", gap: 12 }}>
        <h2>Bookings</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {bookings.length > 0 && (
            <input
              id="booking-search"
              aria-label="Search bookings"
              placeholder="Search name, email or booking ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ maxWidth: 300 }}
            />
          )}
          <button className="btn ghost small" onClick={() => { evReq.reload(); bookingsReq.reload(); }}>Refresh</button>
        </div>
      </div>
      {shown.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Booking ID</th><th>Status</th><th>Customer</th><th>Seats</th><th>Amount</th><th>Booked on</th></tr></thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.id}>
                  <td><b>{b.id}</b></td>
                  <td><BookingBadge b={b} /></td>
                  <td>
                    {b.name}
                    <div className="muted" style={{ fontSize: 12 }}>{b.email} · {b.phone}</div>
                  </td>
                  <td>{b.seats.map((s) => `${s.tier} ${s.label}`).join(", ")}</td>
                  <td>{inr(b.subtotal)}</td>
                  <td>{new Date(b.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          {bookings.length ? "No bookings match your search." : "No online bookings yet. They'll appear here as soon as fans book."}
        </div>
      )}
    </>
  );
}

export default function OrganizerEventPage() {
  return (
    <RequireRole role="organizer">
      <OrganizerEvent />
    </RequireRole>
  );
}
