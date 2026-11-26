"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { readCityCookie } from "@/lib/cities";
import { AGE_LIMITS, CATEGORIES, LANGUAGES, POSTERS } from "@/lib/constants";
import { useApi } from "@/lib/useApi";
import { addDays, isoDate, uid } from "@/lib/format";
import { capacity } from "@/lib/seats";
import type { EventInput, EventItem, EventStatus, Tier } from "@/lib/types";
import { useStore } from "@/store/StoreProvider";
import Icon from "./Icon";
import Poster from "./Poster";

const today = () => isoDate();
const tomorrow = () => isoDate(addDays(1));

const DEFAULT_TIERS: Tier[] = [
  { id: "vip", name: "VIP", price: 3999, rows: 2, perRow: 10 },
  { id: "gold", name: "Gold", price: 1999, rows: 3, perRow: 14 },
  { id: "silver", name: "Silver", price: 999, rows: 4, perRow: 16 },
];

export default function EventForm({ existing }: { existing?: EventItem }) {
  const { toast } = useStore();
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const hasSales = !!existing && existing.booked.length > 0;

  const [form, setForm] = useState({
    title: existing?.title ?? "",
    artist: existing?.artist ?? "",
    category: existing?.category ?? CATEGORIES[0],
    city: existing?.city ?? "",
    venue: existing?.venue ?? "",
    date: existing?.date ?? tomorrow(),
    time: existing?.time ?? "19:00",
    description: existing?.description ?? "",
    imageUrl: existing?.imageUrl ?? "",
    language: existing?.language ?? "English",
    ageLimit: existing?.ageLimit ?? "All ages",
    durationMins: String(existing?.durationMins ?? 120),
  });
  const cities = useApi(() => api.cities(), []);
  // New events default to the organizer's current city.
  useEffect(() => {
    if (existing || form.city || !cities.data) return;
    const saved = readCityCookie();
    const match = cities.data.find((c) => c.slug === saved);
    if (match) setForm((f) => ({ ...f, city: match.name }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cities.data]);
  const [poster, setPoster] = useState(existing?.poster ?? 0);
  const [tiers, setTiers] = useState<Tier[]>(existing?.tiers.map((t) => ({ ...t })) ?? DEFAULT_TIERS);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const setTier = (i: number, k: keyof Tier, v: string) =>
    setTiers((ts) => ts.map((t, j) => (j === i ? { ...t, [k]: k === "name" || k === "id" ? v : Number(v) } : t)));

  const validate = (): string | null => {
    if (!form.title.trim() || !form.artist.trim() || !form.venue.trim()) return "Title, artist and venue are required.";
    if (!form.city) return "Choose the city where the event takes place.";
    if (!existing && form.date < today()) return "Event date can't be in the past.";
    if (form.imageUrl.trim() && !/^https:\/\/\S+$/.test(form.imageUrl.trim())) return "Image URL must start with https://";
    const dur = Number(form.durationMins);
    if (!(dur >= 15 && dur <= 1440)) return "Duration must be between 15 minutes and 24 hours.";
    if (!tiers.length) return "Add at least one ticket tier.";
    for (const t of tiers) {
      if (!t.name.trim()) return "Every tier needs a name.";
      if (!(t.price >= 0)) return `Price for ${t.name} must be 0 or more.`;
      if (!(t.rows >= 1 && t.rows <= 20)) return `Rows for ${t.name} must be between 1 and 20.`;
      if (!(t.perRow >= 1 && t.perRow <= 30)) return `Seats per row for ${t.name} must be between 1 and 30.`;
    }
    return null;
  };

  const submit = async (status: EventStatus) => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const input: EventInput = {
      title: form.title.trim(),
      artist: form.artist.trim(),
      category: form.category,
      city: form.city,
      venue: form.venue.trim(),
      date: form.date,
      time: form.time,
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      language: form.language,
      ageLimit: form.ageLimit,
      durationMins: Number(form.durationMins),
      poster,
      status,
      tiers: tiers.map((t) => ({ ...t, name: t.name.trim() })),
    };
    setSaving(true);
    try {
      const saved = existing ? await api.updateEvent(existing.id, input) : await api.createEvent(input);
      toast(status === "live" ? "Event is live! Fans can now book tickets." : "Saved as draft");
      router.push(`/organizer/events/${saved.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't save the event. Please try again.");
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!existing) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    setSaving(true);
    try {
      await api.deleteEvent(existing.id);
      toast("Event deleted");
      router.push("/organizer");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't delete the event.");
      setSaving(false);
    }
  };

  const liveLabel = existing?.status === "live" ? "Save changes" : "Publish & go live";
  const draftLabel = existing?.status === "live" ? "Save & unpublish" : "Save as draft";

  return (
    <>
      <Link className="back" href={existing ? `/organizer/events/${existing.id}` : "/organizer"}>
        <Icon name="arrow-left" size={16} /> {existing ? existing.title : "Dashboard"}
      </Link>
      <header className="page-head">
        <h1>{existing ? "Edit event" : "List a new event"}</h1>
        <p>{existing ? "Changes are visible to fans as soon as you save." : "Fill in the details, set up your ticket tiers and publish when you're ready."}</p>
      </header>
      <form
        className="form-layout"
        onSubmit={(e) => {
          e.preventDefault();
          submit("live");
        }}
        noValidate
      >
        <div style={{ display: "grid", gap: 20 }}>
          <div className="panel">
            <h3>Event details</h3>
            <div className="form-grid">
              <div className="full">
                <label htmlFor="title">Event title *</label>
                <input id="title" value={form.title} onChange={set("title")} placeholder="e.g. Neon Nights Tour" />
              </div>
              <div>
                <label htmlFor="artist">Artist / Performer *</label>
                <input id="artist" value={form.artist} onChange={set("artist")} />
              </div>
              <div>
                <label htmlFor="category">Category</label>
                <select id="category" value={form.category} onChange={set("category")}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="city">City</label>
                <select id="city" value={form.city} onChange={set("city")}>
                  <option value="" disabled>Select a city</option>
                  {(cities.data ?? []).map((c) => <option key={c.slug} value={c.name}>{c.name}, {c.state}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="venue">Venue *</label>
                <input id="venue" value={form.venue} onChange={set("venue")} />
              </div>
              <div>
                <label htmlFor="date">Date *</label>
                <input id="date" type="date" min={existing ? undefined : today()} value={form.date} onChange={set("date")} />
              </div>
              <div>
                <label htmlFor="time">Start time *</label>
                <input id="time" type="time" value={form.time} onChange={set("time")} />
              </div>
              <div className="full">
                <label htmlFor="description">Description</label>
                <textarea id="description" rows={5} value={form.description} onChange={set("description")} placeholder="What should fans know about this show? Line-up, special guests, set times…" />
              </div>
            </div>
          </div>

          <div className="panel">
            <h3>Good to know</h3>
            <div className="form-grid">
              <div>
                <label htmlFor="language">Language</label>
                <select id="language" value={form.language} onChange={set("language")}>
                  {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="ageLimit">Age limit</label>
                <select id="ageLimit" value={form.ageLimit} onChange={set("ageLimit")}>
                  {AGE_LIMITS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="durationMins">Duration (minutes)</label>
                <input id="durationMins" type="number" min={15} max={1440} step={15} value={form.durationMins} onChange={set("durationMins")} />
              </div>
              <div className="full">
                <label htmlFor="imageUrl">Event image URL (optional)</label>
                <input id="imageUrl" type="url" inputMode="url" placeholder="https://…" value={form.imageUrl} onChange={set("imageUrl")} />
                <div className="hint">A portrait (4:5) image works best. Leave empty to use a generated poster.</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <h3>Ticket tiers & seating</h3>
            <p className="muted" style={{ fontSize: 13, marginTop: -6 }}>
              {hasSales
                ? "The seating layout is locked because tickets have been sold. You can still change prices."
                : "The first tier is closest to the stage. Seats = rows × seats per row."}
            </p>
            {tiers.map((t, i) => (
              <div className="tier-editor" key={t.id || i}>
                <div>
                  <label htmlFor={`tier-name-${i}`}>Tier name</label>
                  <input id={`tier-name-${i}`} value={t.name} readOnly={hasSales} onChange={(e) => setTier(i, "name", e.target.value)} />
                </div>
                <div>
                  <label htmlFor={`tier-price-${i}`}>Price (₹)</label>
                  <input id={`tier-price-${i}`} type="number" min={0} value={t.price} onChange={(e) => setTier(i, "price", e.target.value)} />
                </div>
                <div>
                  <label htmlFor={`tier-rows-${i}`}>Rows</label>
                  <input id={`tier-rows-${i}`} type="number" min={1} max={20} value={t.rows} readOnly={hasSales} onChange={(e) => setTier(i, "rows", e.target.value)} />
                </div>
                <div>
                  <label htmlFor={`tier-per-${i}`}>Seats/row</label>
                  <input id={`tier-per-${i}`} type="number" min={1} max={30} value={t.perRow} readOnly={hasSales} onChange={(e) => setTier(i, "perRow", e.target.value)} />
                </div>
                <div>
                  {!hasSales && tiers.length > 1 && (
                    <button type="button" className="btn ghost small" aria-label={`Remove ${t.name}`} onClick={() => setTiers((ts) => ts.filter((_, j) => j !== i))}>
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!hasSales && (
              <button
                type="button"
                className="btn ghost small"
                onClick={() => setTiers((ts) => [...ts, { id: uid("t"), name: "General", price: 499, rows: 3, perRow: 16 }])}
              >
                + Add tier
              </button>
            )}
            <div className="line total" style={{ marginTop: 14 }}>
              <span>Total capacity</span>
              <span>{capacity({ tiers: tiers.map((t) => ({ ...t, rows: t.rows || 0, perRow: t.perRow || 0 })) })} seats</span>
            </div>
          </div>
        </div>

        <aside className="summary">
          <h3>Preview</h3>
          <Poster
            key={form.imageUrl}
            ev={{ poster, category: form.category, artist: form.artist, imageUrl: /^https:\/\/\S+$/.test(form.imageUrl.trim()) ? form.imageUrl.trim() : "", title: form.title }}
          />
          <label style={{ marginTop: 4 }}>{form.imageUrl.trim() ? "Fallback colour (if the image can't load)" : "Poster colour"}</label>
          <div className="poster-picker">
            {POSTERS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                className={i === poster ? "active" : ""}
                style={{ background: p.bg }}
                aria-label={`${p.name} colour scheme`}
                aria-pressed={i === poster}
                onClick={() => setPoster(i)}
              />
            ))}
          </div>
          {error && <div className="error-text" role="alert" style={{ marginTop: 14 }}><Icon name="alert" size={14} /> {error}</div>}
          <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
            <button type="submit" className="btn block" disabled={saving}>{saving ? "Saving…" : liveLabel}</button>
            <button type="button" className="btn ghost block" disabled={saving} onClick={() => submit("draft")}>{draftLabel}</button>
            {existing && !hasSales && (
              <button type="button" className="btn danger block" disabled={saving} onClick={onDelete}>
                {confirmDelete ? "Click again to delete" : "Delete event"}
              </button>
            )}
          </div>
        </aside>
      </form>
    </>
  );
}
