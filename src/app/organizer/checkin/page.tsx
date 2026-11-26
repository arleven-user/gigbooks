"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import RequireRole from "@/components/RequireRole";
import { api, ApiError } from "@/lib/api";
import { fmtDate, fmtTime, plural } from "@/lib/format";
import type { CheckinResult } from "@/lib/types";

type Outcome =
  | { kind: "admitted"; booking: CheckinResult }
  | { kind: "duplicate"; booking: CheckinResult }
  | { kind: "rejected"; message: string; code: string };

function CheckIn() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [recent, setRecent] = useState<{ code: string; label: string; ok: boolean; at: Date }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = code.trim().toUpperCase();
    if (id.length < 4) return;
    setBusy(true);
    try {
      const b = await api.checkIn(id);
      const o: Outcome = b.alreadyCheckedIn ? { kind: "duplicate", booking: b } : { kind: "admitted", booking: b };
      setOutcome(o);
      setRecent((r) => [{ code: id, label: b.alreadyCheckedIn ? "Already used" : `Admitted · ${plural(b.seats.length, "guest")}`, ok: !b.alreadyCheckedIn, at: new Date() }, ...r].slice(0, 8));
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Check-in failed. Try again.";
      setOutcome({ kind: "rejected", message, code: id });
      setRecent((r) => [{ code: id, label: "Rejected", ok: false, at: new Date() }, ...r].slice(0, 8));
    } finally {
      setBusy(false);
      setCode("");
      inputRef.current?.focus();
    }
  };

  return (
    <div className="checkin-wrap">
      <Link className="back" href="/organizer"><Icon name="arrow-left" size={16} /> Dashboard</Link>
      <header className="page-head">
        <h1>Gate check-in</h1>
        <p>Enter the booking ID printed on the fan&apos;s e-ticket (for example BK1A2B3C4D). Each ticket can be admitted once.</p>
      </header>

      <form className="checkin-form" onSubmit={submit}>
        <input
          ref={inputRef}
          id="checkin-code"
          aria-label="Booking ID"
          placeholder="BOOKING ID"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoFocus
          autoComplete="off"
          spellCheck={false}
        />
        <button className="btn large" disabled={busy || code.trim().length < 4}>
          <Icon name="scan" size={18} /> {busy ? "Checking…" : "Check in"}
        </button>
      </form>

      {outcome?.kind === "admitted" && (
        <div className="checkin-result ok" role="status">
          <h3><Icon name="check" /> Admit {plural(outcome.booking.seats.length, "guest")}</h3>
          <Details b={outcome.booking} />
        </div>
      )}
      {outcome?.kind === "duplicate" && (
        <div className="checkin-result warn" role="status">
          <h3><Icon name="alert" /> Already checked in</h3>
          <p className="small" style={{ margin: "0 0 8px" }}>
            This ticket was used at {new Date(outcome.booking.checkedInAt!).toLocaleTimeString("en-IN", { timeStyle: "short" })}. Don&apos;t admit again.
          </p>
          <Details b={outcome.booking} />
        </div>
      )}
      {outcome?.kind === "rejected" && (
        <div className="checkin-result danger" role="alert">
          <h3><Icon name="close" /> Don&apos;t admit</h3>
          <p style={{ margin: 0 }}>{outcome.code}: {outcome.message}</p>
        </div>
      )}

      {recent.length > 0 && (
        <div className="recent-list">
          <b className="small muted">RECENT SCANS (THIS DEVICE)</b>
          {recent.map((r, i) => (
            <div key={i}>
              <span style={{ fontFamily: "ui-monospace, Consolas, monospace" }}>{r.code}</span>
              <span style={{ color: r.ok ? "var(--ok)" : "var(--warn)" }}>{r.label}</span>
              <span className="muted">{r.at.toLocaleTimeString("en-IN", { timeStyle: "short" })}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Details({ b }: { b: CheckinResult }) {
  return (
    <dl className="kv">
      <dt>Name</dt><dd>{b.name}</dd>
      <dt>Event</dt><dd>{b.event.title}</dd>
      <dt>When</dt><dd>{fmtDate(b.event.date)} · {fmtTime(b.event.time)}</dd>
      <dt>Seats</dt><dd>{b.seats.map((s) => `${s.tier} ${s.label}`).join(", ")}</dd>
      <dt>Booking</dt><dd>{b.id}</dd>
    </dl>
  );
}

export default function CheckInPage() {
  return (
    <RequireRole role="organizer">
      <CheckIn />
    </RequireRole>
  );
}
