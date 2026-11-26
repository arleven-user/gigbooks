import type { EventItem, Seat } from "./types";

export function rowLetter(i: number): string {
  let s = "";
  let n = i + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export interface SeatRow {
  letter: string;
  seats: Seat[];
}
export interface TierLayout {
  tierId: string;
  name: string;
  price: number;
  rows: SeatRow[];
}

/** Seat layout for an event. Rows are lettered continuously across tiers (A = closest to stage). */
export function layout(ev: Pick<EventItem, "tiers">): TierLayout[] {
  let rowIdx = 0;
  return ev.tiers.map((t) => {
    const rows: SeatRow[] = [];
    for (let r = 0; r < t.rows; r++) {
      const letter = rowLetter(rowIdx++);
      const seats: Seat[] = [];
      for (let n = 1; n <= t.perRow; n++) {
        seats.push({
          id: `${t.id}:${letter}${n}`,
          label: `${letter}${n}`,
          row: letter,
          num: n,
          tierId: t.id,
          tierName: t.name,
          price: t.price,
        });
      }
      rows.push({ letter, seats });
    }
    return { tierId: t.id, name: t.name, price: t.price, rows };
  });
}

export function allSeats(ev: Pick<EventItem, "tiers">): Seat[] {
  return layout(ev).flatMap((t) => t.rows.flatMap((r) => r.seats));
}

export function seatIndex(ev: Pick<EventItem, "tiers">): Record<string, Seat> {
  return Object.fromEntries(allSeats(ev).map((s) => [s.id, s]));
}

export const capacity = (ev: Pick<EventItem, "tiers">) =>
  ev.tiers.reduce((a, t) => a + t.rows * t.perRow, 0);

export const minPrice = (ev: Pick<EventItem, "tiers">) =>
  ev.tiers.length ? Math.min(...ev.tiers.map((t) => t.price)) : 0;

export const soldInTier = (ev: EventItem, tierId: string) =>
  ev.booked.filter((s) => s.startsWith(tierId + ":")).length;

/** Value of all sold seats (ticket price only, no fees). */
export function grossSales(ev: EventItem): number {
  const idx = seatIndex(ev);
  return ev.booked.reduce((a, id) => a + (idx[id]?.price ?? 0), 0);
}
