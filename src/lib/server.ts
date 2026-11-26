import "server-only";
import { cache } from "react";
import type { EventFilters } from "./api";
import type { City } from "./cities";
import type { EventItem } from "./types";

// Server-side data loading for SEO-friendly pages (rendered on the server, cached briefly).
const API = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function get<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(`${API}/api${path}`, { next: { revalidate } });
    if (!res.ok) {
      console.error(`[api] GET ${API}/api${path} -> HTTP ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    // Backend unreachable: pages render their empty/offline state. Log why, so it's visible in the terminal.
    const e = err as { message?: string; cause?: { code?: string; message?: string } };
    console.error(`[api] GET ${API}/api${path} failed: ${e.cause?.code ?? e.cause?.message ?? e.message}`);
    return null;
  }
}

export const getCities = cache(async () => (await get<City[]>("/cities", 300)) ?? []);

export const getCity = cache(async (slug: string) => (await getCities()).find((c) => c.slug === slug) ?? null);

export const getEvent = cache((id: string) => get<EventItem>(`/events/${encodeURIComponent(id)}`, 60));

export async function getEvents(f: EventFilters = {}) {
  const pairs = Object.entries(f)
    .filter(([, v]) => v !== undefined && v !== "" && v !== "All")
    .map(([k, v]) => [k, String(v)]);
  const qs = new URLSearchParams(pairs).toString();
  return get<EventItem[]>(`/events${qs ? `?${qs}` : ""}`, 60);
}
