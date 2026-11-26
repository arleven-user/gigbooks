export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function fmtDate(
  d: string,
  opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }
) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", opts);
}

export function fmtTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export function fmtDuration(mins = 120) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h ? `${h} hr${h > 1 ? "s" : ""}` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}

export const uid = (prefix: string) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Local date as YYYY-MM-DD. */
export function isoDate(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(days: number, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d;
}

export type DatePreset = "any" | "today" | "weekend" | "week" | "month";

export const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: "any", label: "Any date" },
  { id: "today", label: "Today" },
  { id: "weekend", label: "This weekend" },
  { id: "week", label: "Next 7 days" },
  { id: "month", label: "Next 30 days" },
];

export function dateRange(p: DatePreset): { dateFrom?: string; dateTo?: string } {
  const today = new Date();
  switch (p) {
    case "today":
      return { dateFrom: isoDate(today), dateTo: isoDate(today) };
    case "weekend": {
      const dow = today.getDay(); // 0 Sun … 6 Sat
      const sat = dow === 0 ? addDays(-1, today) : addDays(6 - dow, today);
      const from = dow === 0 || dow === 6 ? today : sat;
      return { dateFrom: isoDate(from), dateTo: isoDate(addDays(1, sat)) };
    }
    case "week":
      return { dateFrom: isoDate(today), dateTo: isoDate(addDays(7, today)) };
    case "month":
      return { dateFrom: isoDate(today), dateTo: isoDate(addDays(30, today)) };
    default:
      return {};
  }
}

export const eventStart = (date: string, time: string) => new Date(`${date}T${time}:00`);

export const hoursUntil = (date: string, time: string) => (eventStart(date, time).getTime() - Date.now()) / 3_600_000;
