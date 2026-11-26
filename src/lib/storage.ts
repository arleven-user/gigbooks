// Thin wrapper over browser storage (used for the sign-in session and the seat hold).
type Area = "local" | "session";

const area = (a: Area) => (a === "local" ? window.localStorage : window.sessionStorage);

export function readJSON<T>(key: string, a: Area = "local"): T | null {
  try {
    const raw = area(a).getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown, a: Area = "local") {
  try {
    if (value === null || value === undefined) area(a).removeItem(key);
    else area(a).setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked or full: keep working in memory */
  }
}

export const KEYS = {
  session: "gigpass_session_v3",
  pending: "gigpass_pending_v2",
};
