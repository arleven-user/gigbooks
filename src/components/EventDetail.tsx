"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import ErrorState from "@/components/ErrorState";
import EventCard from "@/components/EventCard";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import Poster from "@/components/Poster";
import { api } from "@/lib/api";
import { citySlug } from "@/lib/cities";
import { CANCEL_CUTOFF_HOURS, MAX_SEATS, SITE } from "@/lib/constants";
import { fmtDate, fmtDuration, fmtTime, inr } from "@/lib/format";
import { capacity, minPrice, soldInTier } from "@/lib/seats";
import type { EventItem } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

/** Event page body. `initial` is the server-rendered event; drafts (owner preview) are loaded client-side. */
export default function EventDetail({ id, initial }: { id: string; initial: EventItem | null }) {
  const { ready, user, toast } = useStore();
  const router = useRouter();
  // Wait for the session so organizers can preview their own drafts.
  const fetched = useApi(() => api.getEvent(id), [id, user?.id], ready && !initial);
  const ev = initial ?? fetched.data;
  const { error, loading, reload } = fetched;
  const related = useApi(
    () => api.listEvents({ city: ev!.city, limit: 7 }),
    [ev?.city],
    !!ev
  );

  useEffect(() => {
    if (ev && !initial) document.title = `${ev.title} | ${SITE.name}`;
  }, [ev]);

  if (!initial && error) return <ErrorState error={error} onRetry={reload} backHref="/events" backLabel="Browse events" />;
  if (!ev || (!initial && (!ready || loading))) return <Loading />;

  const isOwner = user?.role === "organizer" && ev.organizerId === user.id;
  const cap = capacity(ev);
  const left = cap - ev.booked.length;
  const soldOut = left === 0;
  const canBook = ev.status === "live" && !soldOut && user?.role !== "organizer";

  const onBook = () => {
    const target = `/events/${ev.id}/seats`;
    router.push(user ? target : `/login?next=${encodeURIComponent(target)}&role=fan`);
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: ev.title, text: `${ev.title} at ${ev.venue}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Link copied to clipboard");
    } catch {
      /* user dismissed the share sheet */
    }
  };

  const bookLabel = soldOut ? "Sold out" : "Book tickets";
  const others = (related.data ?? []).filter((e) => e.id !== ev.id).slice(0, 6);

  return (
    <div className="has-mobile-book">
      <Link className="back" href={isOwner ? `/organizer/events/${ev.id}` : "/events"}>
        <Icon name="arrow-left" size={16} /> {isOwner ? "Back to event dashboard" : "All events"}
      </Link>

      {ev.status === "draft" && (
        <div className="notice warn" style={{ marginBottom: 16 }}>
          <Icon name="eye" /> This is a preview of your draft. Fans can&apos;t see it until you publish it.
        </div>
      )}

      <section className="event-hero">
        <div className="event-hero-bg" aria-hidden><Poster ev={ev} /></div>
        <div className="event-hero-inner">
          <Poster ev={ev} />
          <div>
            <span className="role-tag">{ev.category}</span>
            <h1>{ev.title}</h1>
            <div className="by">{ev.artist}</div>
            <div className="event-facts">
              <div><Icon name="calendar" /> {fmtDate(ev.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
              <div><Icon name="clock" /> {fmtTime(ev.time)} · {fmtDuration(ev.durationMins)}</div>
              <div><Icon name="pin" /> {ev.venue}, {ev.city}</div>
            </div>
            <div className="hero-actions">
              <div className="price-from">From<b>{inr(minPrice(ev))}</b></div>
              {user?.role === "organizer" ? (
                isOwner && <Link className="btn ghost" href={`/organizer/events/${ev.id}/edit`}><Icon name="edit" size={16} /> Edit event</Link>
              ) : (
                <button className="btn large" onClick={onBook} disabled={!canBook}>{bookLabel}</button>
              )}
              <button className="icon-btn" onClick={onShare} aria-label="Share event" title="Share"><Icon name="share" /></button>
            </div>
            {!soldOut && left < cap * 0.2 && (
              <p className="small" style={{ color: "var(--warn)", marginTop: 14 }}>Only {left} seats left. Book soon.</p>
            )}
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div>
          <section className="detail-block">
            <h2>About the event</h2>
            <p className="prose">{ev.description}</p>
          </section>

          <section className="detail-block">
            <h2>Good to know</h2>
            <div className="facts-grid">
              <div className="fact"><Icon name="users" /><span>Age</span><b>{ev.ageLimit ?? "All ages"}</b></div>
              <div className="fact"><Icon name="globe" /><span>Language</span><b>{ev.language ?? "English"}</b></div>
              <div className="fact"><Icon name="clock" /><span>Duration</span><b>{fmtDuration(ev.durationMins)}</b></div>
              <div className="fact"><Icon name="ticket" /><span>Max per order</span><b>{MAX_SEATS} tickets</b></div>
            </div>
          </section>

          <section className="detail-block">
            <h2>Venue</h2>
            <div className="panel venue-card">
              <span className="icon-box"><Icon name="pin" /></span>
              <div>
                <b>{ev.venue}</b>
                <div className="muted">{ev.city}</div>
                <a
                  className="text-link small"
                  style={{ marginTop: 8 }}
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ev.venue}, ${ev.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get directions <Icon name="arrow-right" size={14} />
                </a>
              </div>
            </div>
          </section>

          <section className="detail-block">
            <h2>Frequently asked questions</h2>
            <Faq
              items={[
                { q: "Can I cancel my tickets?", a: `Yes, up to ${CANCEL_CUTOFF_HOURS} hours before the show. The ticket price is refunded; the convenience fee isn't.` },
                { q: "What do I need to show at the entrance?", a: "Your e-ticket with its booking ID and QR code, on your phone or printed." },
                { q: "Is there an age limit?", a: `This event is ${ev.ageLimit ?? "open to all ages"}. Venue staff may ask for ID.` },
              ]}
            />
          </section>
        </div>

        <aside className="sticky-card">
          <div className="panel">
            <h3>Tickets</h3>
            <div className="tier-list">
              {ev.tiers.map((t) => {
                const remaining = t.rows * t.perRow - soldInTier(ev, t.id);
                return (
                  <div className="tier-row" key={t.id}>
                    <div>
                      <b>{t.name}</b>
                      <div className="sub">{remaining > 0 ? `${remaining} available` : "Sold out"}</div>
                    </div>
                    <b>{inr(t.price)}</b>
                  </div>
                );
              })}
            </div>
            {user?.role === "organizer" ? (
              <p className="muted small" style={{ marginTop: 14 }}>You&apos;re signed in as an organizer. Use a fan account to book.</p>
            ) : (
              <button className="btn block" style={{ marginTop: 16 }} onClick={onBook} disabled={!canBook}>{bookLabel}</button>
            )}
            <p className="muted small" style={{ marginTop: 12, marginBottom: 0 }}>Presented by <b>{ev.organizerName}</b></p>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>More events in {ev.city}</h2>
            <Link className="text-link" href={`/explore/${citySlug(ev.city)}`}>See all <Icon name="arrow-right" size={16} /></Link>
          </div>
          <div className="grid">{others.map((e) => <EventCard key={e.id} ev={e} />)}</div>
        </section>
      )}

      {user?.role !== "organizer" && (
        <div className="mobile-book">
          <div className="price-from" style={{ margin: 0 }}>From<b>{inr(minPrice(ev))}</b></div>
          <button className="btn" onClick={onBook} disabled={!canBook}>{bookLabel}</button>
        </div>
      )}
    </div>
  );
}
