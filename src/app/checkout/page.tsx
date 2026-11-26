"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ErrorState from "@/components/ErrorState";
import Icon, { type IconName } from "@/components/Icon";
import Stepper from "@/components/Stepper";
import Loading from "@/components/Loading";
import RequireRole from "@/components/RequireRole";
import { api, ApiError } from "@/lib/api";
import { FEE_RATE } from "@/lib/constants";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { seatIndex } from "@/lib/seats";
import type { PayMethod } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

const PAY_OPTIONS: { id: PayMethod; label: string; icon: IconName }[] = [
  { id: "upi", label: "UPI", icon: "phone" },
  { id: "card", label: "Card", icon: "card" },
  { id: "wallet", label: "Wallet", icon: "wallet" },
];

function Checkout() {
  const { user, pending, clearPending, toast } = useStore();
  const router = useRouter();
  const done = useRef(false);
  const { data: ev, error: loadError, reload } = useApi(() => api.getEvent(pending!.eventId), [pending?.eventId], !!pending);

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [email, setEmail] = useState(user?.email ?? "");
  const [method, setMethod] = useState<PayMethod>("upi");
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({ number: "", exp: "", cvv: "" });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    pending ? Math.max(0, Math.round((pending.holdUntil - Date.now()) / 1000)) : 0
  );

  // Nothing to pay for: go home.
  useEffect(() => {
    if (!done.current && (!pending || !pending.seats.length)) router.replace("/");
  }, [pending, router]);

  // Seat hold countdown.
  useEffect(() => {
    if (!pending) return;
    const tick = () => {
      const left = Math.max(0, Math.round((pending.holdUntil - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !done.current) {
        done.current = true;
        toast("Your seat hold expired. Please select your seats again.");
        const eventId = pending.eventId;
        clearPending();
        router.replace(`/events/${eventId}/seats`);
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [pending, clearPending, router, toast]);

  if (!pending) return null;
  if (loadError) return <ErrorState error={loadError} onRetry={reload} />;
  if (!ev) return <Loading />;

  const idx = seatIndex(ev);
  const seats = pending.seats.map((s) => idx[s]).filter(Boolean);
  const subtotal = seats.reduce((a, s) => a + s.price, 0);
  const fee = Math.round(subtotal * FEE_RATE);
  const alreadySold = pending.seats.filter((s) => ev.booked.includes(s));

  const validate = () => {
    if (!name.trim()) return "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "Enter a valid email address.";
    if (phone.replace(/\D/g, "").length < 10) return "Enter a valid 10-digit phone number.";
    if (method === "upi" && !/^[\w.-]+@[\w]+$/.test(upi.trim())) return "Enter a valid UPI ID (e.g. name@bank).";
    if (method === "card") {
      if (card.number.replace(/\D/g, "").length < 12) return "Enter a valid card number.";
      if (!/^\d{2}\/\d{2}$/.test(card.exp)) return "Enter expiry as MM/YY.";
      if (!/^\d{3,4}$/.test(card.cvv)) return "Enter a valid CVV.";
    }
    return null;
  };

  const backToSeats = (msg: string) => {
    done.current = true;
    toast(msg);
    clearPending();
    router.replace(`/events/${ev.id}/seats`);
  };

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError(null);
    setProcessing(true);
    try {
      const booking = await api.createBooking({
        eventId: ev.id,
        seats: pending.seats,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        method,
        whatsappOptIn,
      });
      done.current = true;
      clearPending();
      router.replace(`/tickets/${booking.id}?new=1`);
    } catch (e) {
      setProcessing(false);
      if (e instanceof ApiError && (e.status === 409 || e.status === 404)) return backToSeats(e.message);
      setError(e instanceof ApiError ? e.message : "Payment failed. Please try again.");
    }
  };

  return (
    <>
      <Link className="back" href={`/events/${ev.id}/seats`}><Icon name="arrow-left" size={16} /> Change seats</Link>
      <Stepper current={1} />
      <div className="checkout">
        <form className="panel" onSubmit={pay} noValidate>
          <div className="timer">
            <Icon name="clock" size={16} /> Complete payment within {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
          </div>
          {alreadySold.length > 0 && (
            <div className="error-text" role="alert" style={{ marginBottom: 12 }}>
              Some of your seats were just sold. <Link href={`/events/${ev.id}/seats`} style={{ textDecoration: "underline" }}>Pick different seats</Link>.
            </div>
          )}
          <h3>Contact details</h3>
          <div className="form-grid">
            <div>
              <label htmlFor="name">Full name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="phone">Mobile number</label>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="full">
              <label htmlFor="email">Email (we send your ticket and receipt here)</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <label className="check-row full" htmlFor="wa-optin">
              <input id="wa-optin" type="checkbox" checked={whatsappOptIn} onChange={(e) => setWhatsappOptIn(e.target.checked)} />
              <span>Send my e-ticket on WhatsApp to this mobile number</span>
            </label>
          </div>

          <h3 style={{ marginTop: 26 }}>Payment method</h3>
          <div className="pay-options">
            {PAY_OPTIONS.map((o) => (
              <button key={o.id} type="button" className={`pay-opt ${method === o.id ? "active" : ""}`} onClick={() => setMethod(o.id)}>
                <Icon name={o.icon} size={16} /> {o.label}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 16 }}>
            {method === "upi" && (
              <>
                <label htmlFor="upi">UPI ID</label>
                <input id="upi" value={upi} onChange={(e) => setUpi(e.target.value)} />
              </>
            )}
            {method === "card" && (
              <div className="form-grid">
                <div className="full">
                  <label htmlFor="card-number">Card number</label>
                  <input id="card-number" inputMode="numeric" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="card-exp">Expiry (MM/YY)</label>
                  <input id="card-exp" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="card-cvv">CVV</label>
                  <input id="card-cvv" inputMode="numeric" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} />
                </div>
              </div>
            )}
            {method === "wallet" && (
              <>
                <label htmlFor="wallet">Wallet</label>
                <select id="wallet">
                  <option>GigPass Wallet</option>
                  <option>PayQuick</option>
                </select>
              </>
            )}
          </div>
          {error && <div className="error-text" role="alert">{error}</div>}
          <div className="notice" style={{ marginTop: 16 }}><Icon name="info" size={16} /> Payments are in test mode: no money is charged.</div>
          <button className="btn block" style={{ marginTop: 8 }} disabled={processing || alreadySold.length > 0}>
            {processing ? "Confirming your seats…" : `Pay ${inr(subtotal + fee)}`}
          </button>
        </form>

        <aside className="summary">
          <h3>Order summary</h3>
          <div className="muted" style={{ fontSize: 13, marginBottom: 10 }}>
            {ev.title}
            <br />
            {fmtDate(ev.date)} · {fmtTime(ev.time)}
            <br />
            {ev.venue}, {ev.city}
          </div>
          <div className="seat-tags">
            {seats.map((s) => <span className="seat-tag" key={s.id}>{s.tierName} · {s.label}</span>)}
          </div>
          {ev.tiers.map((t) => {
            const n = seats.filter((s) => s.tierId === t.id).length;
            return n ? (
              <div className="line" key={t.id}><span>{t.name} × {n}</span><span>{inr(n * t.price)}</span></div>
            ) : null;
          })}
          <div className="line muted"><span>Convenience fee</span><span>{inr(fee)}</span></div>
          <div className="line total"><span>Amount payable</span><span>{inr(subtotal + fee)}</span></div>
        </aside>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <RequireRole role="fan">
      <Checkout />
    </RequireRole>
  );
}
