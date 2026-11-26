"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ErrorState from "@/components/ErrorState";
import Icon from "@/components/Icon";
import Stepper from "@/components/Stepper";
import Loading from "@/components/Loading";
import RequireRole from "@/components/RequireRole";
import SeatMap from "@/components/SeatMap";
import { api, ApiError } from "@/lib/api";
import { FEE_RATE, MAX_SEATS } from "@/lib/constants";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { seatIndex } from "@/lib/seats";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

function SeatSelection() {
  const { id } = useParams<{ id: string }>();
  const { pending, startCheckout, toast } = useStore();
  const router = useRouter();
  const { data: ev, error, loading, reload } = useApi(() => api.getEvent(id), [id]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Once the live seat data arrives, restore a previous selection (e.g. coming back from checkout),
  // dropping any seats that have been sold in the meantime.
  useEffect(() => {
    if (!ev) return;
    const sold = new Set(ev.booked);
    setSelected((cur) => {
      const base = cur.size ? [...cur] : pending?.eventId === ev.id ? pending.seats : [];
      return new Set(base.filter((s) => !sold.has(s)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev]);

  const idx = useMemo(() => (ev ? seatIndex(ev) : {}), [ev]);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !ev) return <Loading />;
  if (ev.status !== "live") return <ErrorState error={new ApiError(404, "This event isn't on sale right now.")} />;

  const toggle = (sid: string) => {
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(sid)) next.delete(sid);
      else if (next.size >= MAX_SEATS) {
        toast(`You can select up to ${MAX_SEATS} seats`);
        return cur;
      } else next.add(sid);
      return next;
    });
  };

  const seats = [...selected].map((s) => idx[s]).filter(Boolean);
  const subtotal = seats.reduce((a, s) => a + s.price, 0);
  const fee = Math.round(subtotal * FEE_RATE);

  const proceed = () => {
    startCheckout(ev.id, [...selected]);
    router.push("/checkout");
  };

  return (
    <>
      <Link className="back" href={`/events/${ev.id}`}><Icon name="arrow-left" size={16} /> {ev.title}</Link>
      <Stepper current={0} />
      <div className="seat-layout">
        <SeatMap event={ev} selected={selected} onToggle={toggle} />
        <aside className="summary">
          <h3>{ev.title}</h3>
          <div className="muted" style={{ fontSize: 13 }}>
            {fmtDate(ev.date)} · {fmtTime(ev.time)}
            <br />
            {ev.venue}
          </div>
          {seats.length ? (
            <>
              <div className="seat-tags">
                {seats.map((s) => <span className="seat-tag" key={s.id}>{s.tierName} · {s.label}</span>)}
              </div>
              <div className="line"><span>{seats.length} ticket{seats.length > 1 ? "s" : ""}</span><span>{inr(subtotal)}</span></div>
              <div className="line muted"><span>Convenience fee (5%)</span><span>{inr(fee)}</span></div>
              <div className="line total"><span>Total</span><span>{inr(subtotal + fee)}</span></div>
              <button className="btn block" style={{ marginTop: 14 }} onClick={proceed}>Proceed to pay</button>
              <button className="link-btn" style={{ marginTop: 10 }} onClick={() => setSelected(new Set())}>Clear selection</button>
            </>
          ) : (
            <p className="muted" style={{ marginTop: 18 }}>Tap on seats to select them. You can book up to {MAX_SEATS} seats.</p>
          )}
          <button className="link-btn" style={{ marginTop: 10, display: "block" }} onClick={reload}>Refresh seat availability</button>
        </aside>
      </div>
    </>
  );
}

export default function SeatsPage() {
  return (
    <RequireRole role="fan">
      <SeatSelection />
    </RequireRole>
  );
}
