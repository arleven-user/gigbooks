import type { IconName } from "@/components/Icon";

export const SITE = {
  name: "GigPass",
  /** Public address of the website, used for canonical URLs, sitemap and share links. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  tagline: "Live concerts, comedy and festivals near you",
  supportEmail: "support@gigpass.in",
  supportPhone: "+91 80 4000 1234",
  supportHours: "Mon–Sat, 10am–7pm IST",
};

export const FEE_RATE = 0.05;
export const MAX_SEATS = 10;
export const HOLD_SECONDS = 8 * 60;
export const CANCEL_CUTOFF_HOURS = 24;

/** Poster colour schemes used when an event has no image. */
export const POSTERS = [
  { name: "Sunset", bg: "linear-gradient(135deg,#ff512f,#dd2476)" },
  { name: "Violet", bg: "linear-gradient(135deg,#5b0eeb,#c026d3)" },
  { name: "Ocean", bg: "linear-gradient(135deg,#0ea5e9,#1d4ed8)" },
  { name: "Copper", bg: "linear-gradient(135deg,#b45309,#e8a87c)" },
  { name: "Amber", bg: "linear-gradient(135deg,#f59e0b,#ef4444)" },
  { name: "Emerald", bg: "linear-gradient(135deg,#047857,#22c55e)" },
  { name: "Midnight", bg: "linear-gradient(135deg,#1e293b,#4f46e5)" },
  { name: "Rose", bg: "linear-gradient(135deg,#e11d48,#7c3aed)" },
];

export const CATEGORY_META: Record<string, { icon: IconName; blurb: string }> = {
  Concert: { icon: "music", blurb: "Bands, singers and live tours" },
  Comedy: { icon: "smile", blurb: "Stand-up, improv and open mics" },
  "DJ Night": { icon: "headphones", blurb: "Club nights and electronic sets" },
  Festival: { icon: "flag", blurb: "Multi-artist, all-day line-ups" },
  Classical: { icon: "feather", blurb: "Orchestras, recitals and chamber music" },
};
export const CATEGORIES = Object.keys(CATEGORY_META);

/** Plural label for headings and links, e.g. "Festivals", "Comedy shows". */
export function categoryPlural(c: string) {
  return (
    { Concert: "Concerts", Comedy: "Comedy shows", "DJ Night": "DJ nights", Festival: "Festivals", Classical: "Classical performances" } as Record<string, string>
  )[c] ?? c;
}
export const LANGUAGES = ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Instrumental", "Multiple"];
export const AGE_LIMITS = ["All ages", "5+", "12+", "16+", "18+", "21+"];
