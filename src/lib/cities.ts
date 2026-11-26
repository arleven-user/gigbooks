export interface City {
  name: string;
  slug: string;
  state: string;
  lat: number;
  lng: number;
  popular: boolean;
  eventCount?: number;
}

export const CITY_COOKIE = "gp_city";

export const citySlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function nearestCity(cities: City[], lat: number, lng: number) {
  let best: City | null = null;
  let bestKm = Infinity;
  for (const c of cities) {
    const km = distanceKm(lat, lng, c.lat, c.lng);
    if (km < bestKm) {
      best = c;
      bestKm = km;
    }
  }
  return best ? { city: best, km: bestKm } : null;
}

/** Cities sorted by distance from `from` (excluding itself). */
export function nearbyCities(cities: City[], from: City) {
  return cities
    .filter((c) => c.slug !== from.slug)
    .map((c) => ({ city: c, km: distanceKm(from.lat, from.lng, c.lat, c.lng) }))
    .sort((a, b) => a.km - b.km);
}

// ---- browser-only helpers ----
export function readCityCookie(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${CITY_COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function writeCityCookie(slug: string) {
  document.cookie = `${CITY_COOKIE}=${encodeURIComponent(slug)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}
