import { ImageResponse } from "next/og";
import { POSTERS, SITE } from "@/lib/constants";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { minPrice } from "@/lib/seats";
import { getEvent } from "@/lib/server";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Event on GigPass";

// Share image for WhatsApp, Facebook, X and Google, generated from the event details.
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ev = await getEvent(id);
  const bg = ev ? POSTERS[((ev.poster % POSTERS.length) + POSTERS.length) % POSTERS.length].bg : POSTERS[0].bg;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: bg, color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>
          <span>Gig</span>
          <span style={{ color: "#14141b" }}>Pass</span>
        </div>
        {ev ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, opacity: 0.9, textTransform: "uppercase", letterSpacing: 2 }}>{ev.category} · {ev.city}</div>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.05, marginTop: 12, maxWidth: 1050 }}>{ev.title}</div>
            <div style={{ display: "flex", fontSize: 34, marginTop: 16, opacity: 0.95 }}>{ev.artist}</div>
            <div style={{ display: "flex", fontSize: 30, marginTop: 28 }}>
              {fmtDate(ev.date)} · {fmtTime(ev.time)} · {ev.venue}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800 }}>{SITE.tagline}</div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", background: "#fff", color: "#14141b", padding: "14px 28px", borderRadius: 14, fontSize: 30, fontWeight: 700 }}>
            {ev ? `Tickets from ${inr(minPrice(ev)).replace("₹", "Rs. ")}` : "Book now"}
          </div>
          <div style={{ display: "flex", fontSize: 26, opacity: 0.9 }}>{SITE.url.replace(/^https?:\/\//, "")}</div>
        </div>
      </div>
    ),
    size
  );
}
