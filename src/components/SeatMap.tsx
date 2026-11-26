"use client";

import { inr } from "@/lib/format";
import { layout } from "@/lib/seats";
import type { EventItem } from "@/lib/types";

interface Props {
  event: EventItem;
  selected: Set<string>;
  onToggle: (seatId: string) => void;
}

export default function SeatMap({ event, selected, onToggle }: Props) {
  const booked = new Set(event.booked);
  const tiers = layout(event);

  return (
    <div className="seatmap">
      <div className="stage">STAGE</div>
      {tiers.map((t) => {
        const mid = Math.ceil((t.rows[0]?.seats.length ?? 0) / 2);
        return (
          <div className="tier-block" key={t.tierId}>
            <div className="tier-head">
              <b>{t.name}</b> · {inr(t.price)}
            </div>
            {t.rows.map((row) => (
              <div className="seat-row" key={row.letter}>
                <span className="row-label">{row.letter}</span>
                {row.seats.map((s) => {
                  const sold = booked.has(s.id);
                  const isSel = selected.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`seat ${s.num === mid + 1 ? "gap" : ""} ${isSel ? "selected" : ""}`}
                      disabled={sold}
                      aria-pressed={isSel}
                      aria-label={`Seat ${s.label}, ${t.name}, ${inr(s.price)}${sold ? ", sold" : ""}`}
                      title={`${s.label} · ${inr(s.price)}`}
                      onClick={() => onToggle(s.id)}
                    >
                      {s.num}
                    </button>
                  );
                })}
                <span className="row-label">{row.letter}</span>
              </div>
            ))}
          </div>
        );
      })}
      <div className="legend">
        <span><i />Available</span>
        <span><i className="sel" />Selected</span>
        <span><i className="sold" />Sold</span>
      </div>
    </div>
  );
}
