"use client";

import Link from "next/link";
import { useState } from "react";
import ErrorState from "@/components/ErrorState";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import RequireRole from "@/components/RequireRole";
import { api, ApiError } from "@/lib/api";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { capacity, grossSales } from "@/lib/seats";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

function Dashboard() {
  const { user, toast } = useStore();
  const { data: mine, error, loading, reload, setData } = useApi(() => api.organizerEvents(), []);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !mine) return <Loading />;

  const sold = mine.reduce((a, e) => a + e.booked.length, 0);
  const cap = mine.reduce((a, e) => a + capacity(e), 0);
  const revenue = mine.reduce((a, e) => a + grossSales(e), 0);
  const orders = mine.reduce((a, e) => a + e.bookingsCount, 0);
  const checkedIn = mine.reduce((a, e) => a + (e.checkedInCount ?? 0), 0);
  const live = mine.filter((e) => e.status === "live").length;

  const onToggle = async (id: string, current: "live" | "draft") => {
    setBusyId(id);
    try {
      const updated = await api.setEventStatus(id, current === "live" ? "draft" : "live");
      setData(mine.map((e) => (e.id === id ? { ...e, status: updated.status } : e)));
      toast(updated.status === "live" ? `"${updated.title}" is now live!` : `"${updated.title}" moved to draft`);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Couldn't update the event");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="section-title">
        <div>
          <h2>Welcome back, {user?.name}</h2>
          <div className="muted" style={{ marginTop: 4 }}>Manage your events and track ticket sales.</div>
        </div>
        <div className="actions">
          <Link className="btn ghost" href="/organizer/checkin"><Icon name="scan" size={16} /> Gate check-in</Link>
          <Link className="btn" href="/organizer/events/new"><Icon name="plus" size={16} /> List new event</Link>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 20 }}>
        <div className="stat">
          <div className="label">Total events</div>
          <div className="value">{mine.length}</div>
          <div className="muted" style={{ fontSize: 12 }}>{live} live · {mine.length - live} draft</div>
        </div>
        <div className="stat">
          <div className="label">Tickets sold</div>
          <div className="value">{sold.toLocaleString("en-IN")}</div>
          <div className="muted" style={{ fontSize: 12 }}>of {cap.toLocaleString("en-IN")} seats</div>
        </div>
        <div className="stat">
          <div className="label">Gross revenue</div>
          <div className="value">{inr(revenue)}</div>
          <div className="muted" style={{ fontSize: 12 }}>ticket value, excl. fees</div>
        </div>
        <div className="stat">
          <div className="label">Online bookings</div>
          <div className="value">{orders}</div>
          <div className="muted" style={{ fontSize: 12 }}>{checkedIn} checked in at the gate</div>
        </div>
      </div>

      <div className="section-title"><h2>Your events</h2></div>
      {mine.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Event</th><th>Date</th><th>City</th><th>Status</th><th>Sales</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {mine.map((e) => {
                const c = capacity(e);
                const pct = c ? Math.round((e.booked.length / c) * 100) : 0;
                return (
                  <tr key={e.id}>
                    <td>
                      <Link href={`/organizer/events/${e.id}`}><b>{e.title}</b></Link>
                      <div className="muted" style={{ fontSize: 12 }}>{e.artist}</div>
                    </td>
                    <td>
                      {fmtDate(e.date, { day: "numeric", month: "short", year: "numeric" })}
                      <div className="muted" style={{ fontSize: 12 }}>{fmtTime(e.time)}</div>
                    </td>
                    <td>{e.city}</td>
                    <td><span className={`status ${e.status}`}>{e.status === "live" ? "● Live" : "Draft"}</span></td>
                    <td>
                      <div className="progress"><span style={{ width: `${pct}%` }} /></div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{e.booked.length}/{c} · {pct}%</div>
                    </td>
                    <td>
                      <div className="actions">
                        <Link className="btn ghost small" href={`/organizer/events/${e.id}`}>View</Link>
                        <Link className="btn ghost small" href={`/organizer/events/${e.id}/edit`}>Edit</Link>
                        <button
                          className={`btn small ${e.status === "live" ? "ghost" : ""}`}
                          disabled={busyId === e.id}
                          onClick={() => onToggle(e.id, e.status)}
                        >
                          {e.status === "live" ? "Unpublish" : "Go live"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          You haven&apos;t listed any events yet.
          <br />
          <br />
          <Link className="btn" href="/organizer/events/new" style={{ marginTop: 12 }}>List your first event</Link>
        </div>
      )}
    </>
  );
}

export default function OrganizerPage() {
  return (
    <RequireRole role="organizer">
      <Dashboard />
    </RequireRole>
  );
}
