"use client";

import { useState } from "react";
import { CATEGORY_META, POSTERS } from "@/lib/constants";
import Icon from "./Icon";

export interface PosterSource {
  poster: number;
  category?: string;
  imageUrl?: string;
  title?: string;
  artist?: string;
}

export function posterBg(index: number) {
  return POSTERS[((index % POSTERS.length) + POSTERS.length) % POSTERS.length].bg;
}

/**
 * Event artwork. Uses the organizer's image when there is one; otherwise a typographic
 * gig poster (title + artist on the event's colour scheme). Text scales with the poster's width
 * and is hidden on thumbnails, where only the category icon shows.
 */
export default function Poster({
  ev,
  className = "poster",
  children,
}: {
  ev: PosterSource;
  className?: string;
  children?: React.ReactNode;
}) {
  const [broken, setBroken] = useState(false);
  const icon = CATEGORY_META[ev.category ?? ""]?.icon ?? "music";
  const showImage = !!ev.imageUrl && !broken;

  return (
    <div className={className} style={{ background: posterBg(ev.poster) }}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="poster-img" src={ev.imageUrl} alt={ev.title ?? ""} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <span className="poster-art" aria-hidden>
          <span className="poster-icon"><Icon name={icon} size={24} strokeWidth={1.8} /></span>
          {ev.title && <span className="poster-title">{ev.title}</span>}
          {ev.artist && <span className="poster-artist">{ev.artist}</span>}
        </span>
      )}
      {children}
    </div>
  );
}
