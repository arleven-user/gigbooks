import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { getCities, getEvents } from "@/lib/server";

export const revalidate = 3600; // rebuilt hourly so new events are picked up

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url;
  const now = new Date();
  const [cities, events] = await Promise.all([getCities(), getEvents({ limit: 100 })]);

  type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  const pages: { url: string; changeFrequency: Freq; priority: number }[] = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/events`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/for-organizers`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/help`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/refund-policy`, changeFrequency: "yearly", priority: 0.1 },
  ];
  const staticPages: MetadataRoute.Sitemap = pages.map((p) => ({ ...p, lastModified: now }));

  const cityPages: MetadataRoute.Sitemap = cities.map((c) => ({
    url: `${base}/explore/${c.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: c.eventCount ? 0.8 : 0.4,
  }));

  const eventPages: MetadataRoute.Sitemap = (events ?? []).map((e) => ({
    url: `${base}/events/${e.id}`,
    lastModified: new Date(e.createdAt),
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticPages, ...cityPages, ...eventPages];
}
