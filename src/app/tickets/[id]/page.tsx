"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import BookingBadge from "@/components/BookingBadge";
import ErrorState from "@/components/ErrorState";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import Poster from "@/components/Poster";
import QRCode from "@/components/QRCode";
import TicketDelivery from "@/components/TicketDelivery";
import RequireRole from "@/components/RequireRole";
import Stepper from "@/components/Stepper";
import { api, ApiError } from "@/lib/api";
import { CANCEL_CUTOFF_HOURS } from "@/lib/constants";
import { fmtDate, fmtTime, hoursUntil, inr } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";


function Ticket() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get("new") === "1";
  const { toast } = useStore();
  const { data: b, error, loading, reload, setData } = useApi(() => api.getBooking(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  if (error) return <ErrorState error={error} onRetry={reload} backHref="/tickets" backLabel="See my tickets" />;
  if (loading || !b) return <Loading />;
  const ev = b.event;
  const cancelled = b.status === "cancelled";
  const canCancel = !cancelled && !b.checkedInAt && hoursUntil(ev.date, ev.time) >= CANCEL_CUTOFF_HOURS;

  const onCancel = async () => {
    setCancelling(true);
    setCancelError(null);
    try {
      const updated = await api.cancelBooking(b.id);
      setData(updated);
      setConfirming(false);
      toast(`Booking cancelled. ${inr(updated.refundAmount ?? 0)} will be refunded.`);
    } catch (e) {
      setCancelError(e instanceof ApiError ? e.message : "Couldn't cancel the booking. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      {isNew && !cancelled ? (
        <>
          <Stepper current={2} />
          <div className="success-head">
            <div className="check"><Icon name="check" size={30} strokeWidth={3} /></div>
            <h1 style={{ margin: 0, fontSize: 28 }}>You&apos;re going!</h1>
            <p className="muted">Booking confirmed. Your ticket and receipt are below, ready to download.</p>
          </div>
        </>
      ) : (
        <Link className="back" href="/tickets"><Icon name="arrow-left" size={16} /> My tickets</Link>
      )}

      {cancelled && (
        <div className="notice danger" style={{ maxWidth: 660, margin: "0 auto 16px" }}>
          <Icon name="refund" />
          <span>
            This booking was cancelled{b.cancelledAt ? ` on ${new Date(b.cancelledAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}` : ""}.
            {" "}A refund of <b>{inr(b.refundAmount ?? 0)}</b> goes back to your original payment method within 5–7 working days.
          </span>
        </div>
      )}

      <div className={`ticket ${cancelled ? "cancelled" : ""}`}>
        <div className="ticket-top">
          <Poster ev={ev} />
          <div>
            <BookingBadge b={b} />
            <h2 style={{ margin: "8px 0 4px" }}>{ev.title}</h2>
            <div className="muted">{ev.artist}</div>
            <div style={{ marginTop: 8, fontSize: 14 }}>
              {fmtDate(ev.date)} · {fmtTime(ev.time)}
              <br />
              {ev.venue}, {ev.city}
            </div>
          </div>
        </div>
        <div className="ticket-cut" />
        <div className="ticket-bottom">
          <dl className="kv">
            <dt>Booking ID</dt><dd>{b.id}</dd>
            <dt>Name</dt><dd>{b.name}</dd>
            <dt>Seats</dt><dd>{b.seats.map((s) => `${s.tier} ${s.label}`).join(", ")}</dd>
            <dt>Tickets</dt><dd>{b.seats.length}</dd>
            <dt>Amount paid</dt><dd>{inr(b.total)} via {b.method.toUpperCase()}</dd>
            {b.checkedInAt && (<><dt>Admitted</dt><dd>{new Date(b.checkedInAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</dd></>)}
          </dl>
          {!cancelled && <QRCode text={b.id} />}
        </div>
      </div>

      <TicketDelivery booking={b} onChange={setData} />

      <div className="ticket-actions">
        {!cancelled && <button className="btn ghost" onClick={() => window.print()}><Icon name="printer" size={16} /> Print this page</button>}
        <Link className="btn ghost" href={`/events/${ev.id}`}>View event</Link>
        <Link className="btn ghost" href="/tickets">All my tickets</Link>
      </div>

      {!cancelled && (
        <div className="panel" style={{ maxWidth: 660, margin: "28px auto 0" }}>
          <h3>Need to cancel?</h3>
          {canCancel ? (
            confirming ? (
              <>
                <p className="muted">
                  Cancel all {b.seats.length} ticket(s)? You&apos;ll get <b style={{ color: "var(--text)" }}>{inr(b.subtotal)}</b> back.
                  The {inr(b.fee)} convenience fee isn&apos;t refundable. This can&apos;t be undone.
                </p>
                {cancelError && <div className="error-text" role="alert"><Icon name="alert" size={14} /> {cancelError}</div>}
                <div className="actions" style={{ marginTop: 12 }}>
                  <button className="btn danger" onClick={onCancel} disabled={cancelling}>
                    {cancelling ? "Cancelling…" : "Yes, cancel booking"}
                  </button>
                  <button className="btn ghost" onClick={() => setConfirming(false)} disabled={cancelling}>Keep my tickets</button>
                </div>
              </>
            ) : (
              <>
                <p className="muted">
                  You can cancel up to {CANCEL_CUTOFF_HOURS} hours before the show and get the ticket price back.{" "}
                  <Link className="text-link" href="/refund-policy">Refund policy</Link>
                </p>
                <button className="btn danger" onClick={() => setConfirming(true)}>Cancel booking</button>
              </>
            )
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              {b.checkedInAt
                ? "This ticket has already been used at the venue."
                : `Bookings can only be cancelled up to ${CANCEL_CUTOFF_HOURS} hours before the show.`}
            </p>
          )}
        </div>
      )}
    </>
  );
}

export default function TicketPage() {
  return (
    <RequireRole role="fan">
      <Suspense fallback={<Loading />}>
        <Ticket />
      </Suspense>
    </RequireRole>
  );
}
