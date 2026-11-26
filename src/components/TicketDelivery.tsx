"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Booking, DeliveryChannel, DeliveryState } from "@/lib/types";
import { useStore } from "@/store/StoreProvider";
import Icon from "./Icon";

const POLL_MS = 2500;
const MAX_POLLS = 12;

function maskPhone(raw?: string) {
  const d = (raw ?? "").replace(/\D/g, "");
  if (d.length < 10) return raw ?? "";
  const last10 = d.slice(-10);
  return `+${d.length > 10 ? d.slice(0, d.length - 10) : "91"} ${last10.slice(0, 5)} ${last10.slice(5)}`;
}

function describe(channel: DeliveryChannel, s: DeliveryState | undefined, b: Booking) {
  const target = channel === "email" ? b.email : maskPhone(b.phone);
  switch (s?.status) {
    case "sent":
      return { tone: "ok", text: channel === "email" ? `Sent to ${target}` : `Sent on WhatsApp to ${target}` };
    case "pending":
      return { tone: "pending", text: channel === "email" ? `Sending to ${target}…` : `Sending on WhatsApp to ${target}…` };
    case "failed":
      return { tone: "fail", text: channel === "email" ? `Couldn't send to ${target}` : `Couldn't send on WhatsApp to ${target}` };
    case "skipped":
      return { tone: "idle", text: `Not requested. Send it to ${target}?` };
    default:
      return null; // channel not available on this site yet
  }
}

/** Download buttons + email / WhatsApp delivery status with resend. */
export default function TicketDelivery({ booking, onChange }: { booking: Booking; onChange: (b: Booking) => void }) {
  const { toast } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const cancelled = booking.status === "cancelled";
  const pending = Object.values(booking.delivery ?? {}).some((d) => d?.status === "pending");

  // While a message is being sent, refresh the status a few times.
  useEffect(() => {
    if (!pending) return;
    let polls = 0;
    const t = setInterval(async () => {
      polls += 1;
      try {
        onChange(await api.getBooking(booking.id));
      } catch {
        /* keep the current state */
      }
      if (polls >= MAX_POLLS) clearInterval(t);
    }, POLL_MS);
    return () => clearInterval(t);
  }, [pending, booking.id, onChange]);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const resend = (channel: DeliveryChannel) =>
    run(channel, async () => {
      onChange(await api.resendBooking(booking.id, channel));
      toast(channel === "email" ? "Sending your ticket by email…" : "Sending your ticket on WhatsApp…");
    });

  const channels: DeliveryChannel[] = cancelled ? ["email"] : ["email", "whatsapp"];
  const rows = channels
    .map((ch) => ({ ch, info: describe(ch, booking.delivery?.[ch], booking) }))
    .filter((r) => r.info !== null);

  return (
    <div className="panel" style={{ maxWidth: 660, margin: "24px auto 0" }}>
      <h3>{cancelled ? "Your receipt" : "Your ticket & receipt"}</h3>
      <div className="download-row">
        {!cancelled && (
          <button className="btn" disabled={busy === "ticket"} onClick={() => run("ticket", () => api.downloadTicket(booking.id))}>
            <Icon name="ticket" size={16} /> {busy === "ticket" ? "Preparing…" : "Download ticket (PDF)"}
          </button>
        )}
        <button className="btn ghost" disabled={busy === "receipt"} onClick={() => run("receipt", () => api.downloadReceipt(booking.id))}>
          <Icon name="printer" size={16} /> {busy === "receipt" ? "Preparing…" : "Download receipt (PDF)"}
        </button>
      </div>

      {rows.length > 0 && (
        <div className="delivery" style={{ marginTop: 16 }}>
          {rows.map(({ ch, info }) => (
            <div className="delivery-row" key={ch}>
              <span className={`ch-icon ${ch === "whatsapp" ? "wa" : ""}`}>
                <Icon name={ch === "email" ? "mail" : "message"} size={18} />
              </span>
              <div className="grow">
                <b>{ch === "email" ? "Email" : "WhatsApp"}</b>
                <span>{info!.text}</span>
              </div>
              {info!.tone === "ok" && <span className="badge ok"><Icon name="check" size={12} strokeWidth={3} /> Sent</span>}
              {info!.tone === "pending" && <span className="spinner sm" aria-label="Sending" />}
              {info!.tone === "fail" && <span className="badge danger">Failed</span>}
              {!cancelled && info!.tone !== "pending" && (
                <button className="btn ghost small" disabled={busy === ch} onClick={() => resend(ch)}>
                  {busy === ch ? "Sending…" : info!.tone === "idle" ? "Send" : "Resend"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
