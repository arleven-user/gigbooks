"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { minPrice } from "@/lib/seats";
import type { EventItem } from "@/lib/types";
import Icon from "./Icon";
import Poster from "./Poster";

/** Rotating banner of featured events. */
export default function HeroCarousel({ events }: { events: EventItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = events.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 5500);
    return () => clearInterval(t);
  }, [n, paused]);

  if (!n) return null;

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="Featured events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {events.map((ev, idx) => (
          <div className="hero-slide" key={ev.id} aria-roledescription="slide" aria-label={`${idx + 1} of ${n}`} aria-hidden={idx !== i}>
            <div className="hero-slide-bg" aria-hidden><Poster ev={ev} /></div>
            <div className="hero-slide-content">
              <span className="hero-chip">{ev.category} · {ev.city}</span>
              <h2>{ev.title}</h2>
              <p>{ev.artist}</p>
              <div className="hero-meta">
                <span><Icon name="calendar" size={16} /> {fmtDate(ev.date)} · {fmtTime(ev.time)}</span>
                <span><Icon name="pin" size={16} /> {ev.venue}</span>
              </div>
              <div className="hero-cta">
                <Link className="btn light" href={`/events/${ev.id}`} tabIndex={idx === i ? 0 : -1}>Book now</Link>
                <span>From <b>{inr(minPrice(ev))}</b></span>
              </div>
            </div>
            <Poster ev={ev} className="poster hero-slide-poster" />
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button className="hero-nav prev" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous slide"><Icon name="arrow-left" /></button>
          <button className="hero-nav next" onClick={() => setI((i + 1) % n)} aria-label="Next slide"><Icon name="arrow-right" /></button>
          <div className="hero-dots">
            {events.map((ev, idx) => (
              <button key={ev.id} className={idx === i ? "active" : ""} onClick={() => setI(idx)} aria-label={`Show slide ${idx + 1}`} aria-current={idx === i} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
