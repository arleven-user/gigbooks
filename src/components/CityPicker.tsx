"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { nearestCity, type City } from "@/lib/cities";
import Icon from "./Icon";

interface Props {
  cities: City[];
  current: string | null;
  canClose: boolean;
  onSelect: (city: City, how: "manual" | "gps") => void;
  onClose: () => void;
}

/** City selection dialog: search, detect my location (GPS), popular cities, all cities. */
export default function CityPicker({ cities, current, canClose, onSelect, onClose }: Props) {
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && canClose && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [canClose, onClose]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return cities.filter((c) => c.name.toLowerCase().includes(needle) || c.state.toLowerCase().includes(needle)).slice(0, 8);
  }, [q, cities]);

  const popular = cities.filter((c) => c.popular);
  const others = [...cities].filter((c) => !c.popular).sort((a, b) => a.name.localeCompare(b.name));

  const detect = () => {
    if (!("geolocation" in navigator)) {
      setGeoError("Your browser doesn't support location. Please choose your city.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const near = nearestCity(cities, pos.coords.latitude, pos.coords.longitude);
        if (near) onSelect(near.city, "gps");
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location access is blocked. Allow it in your browser settings, or choose your city below."
            : "We couldn't find your location. Please choose your city below."
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60_000 }
    );
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && canClose && onClose()}>
      <div className="modal city-modal" role="dialog" aria-modal="true" aria-labelledby="city-modal-title">
        <div className="city-search">
          <Icon name="search" />
          <input
            ref={inputRef}
            id="city-search"
            aria-label="Search for your city"
            placeholder="Search for your city"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
          {canClose && (
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <Icon name="close" />
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <div className="city-results">
            {results.map((c) => (
              <button key={c.slug} onClick={() => onSelect(c, "manual")}>
                <Icon name="pin" size={16} /> {c.name}
                <span>{c.state}</span>
              </button>
            ))}
          </div>
        ) : q.trim() ? (
          <p className="muted small" style={{ padding: "12px 20px" }}>We don&apos;t list events in &ldquo;{q.trim()}&rdquo; yet.</p>
        ) : null}

        <button className="detect-btn" onClick={detect} disabled={locating}>
          <Icon name="pin" size={18} /> {locating ? "Detecting your location…" : "Detect my location"}
        </button>
        {geoError && <p className="error-text" style={{ padding: "0 20px", marginTop: 0 }}>{geoError}</p>}

        <h2 id="city-modal-title" className="city-modal-title">Popular cities</h2>
        <div className="city-grid">
          {popular.map((c) => (
            <button key={c.slug} className={current === c.slug ? "active" : ""} onClick={() => onSelect(c, "manual")}>
              <span className="city-mark" aria-hidden>{c.name.slice(0, 2).toUpperCase()}</span>
              {c.name}
              {!!c.eventCount && <small>{c.eventCount} {c.eventCount === 1 ? "event" : "events"}</small>}
            </button>
          ))}
        </div>

        <div style={{ textAlign: "center", padding: "6px 0 16px" }}>
          <button className="text-link" style={{ background: "none", border: 0 }} onClick={() => setShowAll((s) => !s)}>
            {showAll ? "Hide all cities" : "View all cities"}
          </button>
        </div>
        {showAll && (
          <div className="city-all">
            {others.map((c) => (
              <button key={c.slug} className={current === c.slug ? "active" : ""} onClick={() => onSelect(c, "manual")}>
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
