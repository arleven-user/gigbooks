import { NextResponse, type NextRequest } from "next/server";
import { citySlug, nearestCity } from "@/lib/cities";
import { getCities } from "@/lib/server";

export const dynamic = "force-dynamic";

/**
 * Best-guess city from the visitor's IP address, using the geo headers that hosting
 * platforms add (Netlify, Vercel, Cloudflare). Returns { city: null } when unavailable
 * (e.g. on localhost), in which case the site asks the visitor instead.
 */
export async function GET(req: NextRequest) {
  const h = req.headers;
  let lat: number | undefined;
  let lng: number | undefined;
  let cityName: string | undefined;

  // Netlify: base64 JSON in x-nf-geo
  const nf = h.get("x-nf-geo");
  if (nf) {
    try {
      const geo = JSON.parse(Buffer.from(nf, "base64").toString("utf8"));
      cityName = geo?.city;
      lat = Number(geo?.latitude ?? geo?.lat);
      lng = Number(geo?.longitude ?? geo?.lng);
    } catch {
      /* ignore malformed header */
    }
  }
  // Vercel
  cityName ??= h.get("x-vercel-ip-city") ? decodeURIComponent(h.get("x-vercel-ip-city")!) : undefined;
  lat = Number.isFinite(lat) ? lat : Number(h.get("x-vercel-ip-latitude") ?? NaN);
  lng = Number.isFinite(lng) ? lng : Number(h.get("x-vercel-ip-longitude") ?? NaN);
  // Cloudflare (when "Add visitor location headers" is enabled)
  cityName ??= h.get("cf-ipcity") ?? undefined;
  lat = Number.isFinite(lat) ? lat : Number(h.get("cf-iplatitude") ?? NaN);
  lng = Number.isFinite(lng) ? lng : Number(h.get("cf-iplongitude") ?? NaN);

  const cities = await getCities();
  let match = cityName ? cities.find((c) => c.slug === citySlug(cityName!)) : undefined;
  if (!match && Number.isFinite(lat) && Number.isFinite(lng)) {
    const near = nearestCity(cities, lat!, lng!);
    // Only trust the IP guess if it's reasonably close to a city we serve.
    if (near && near.km <= 150) match = near.city;
  }

  return NextResponse.json(
    { city: match ? { name: match.name, slug: match.slug } : null, source: match ? "ip" : null },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
