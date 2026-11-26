"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { api, ApiError } from "@/lib/api";
import { SITE } from "@/lib/constants";
import { useStore } from "@/store/StoreProvider";

const TOPICS = [
  { value: "booking", label: "A booking or ticket" },
  { value: "refund", label: "Cancellation or refund" },
  { value: "organizer", label: "Selling tickets / organizer account" },
  { value: "other", label: "Something else" },
];

export default function ContactPage() {
  const { user } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("booking");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = (name || user?.name || "").trim();
    const em = (email || user?.email || "").trim();
    if (n.length < 2) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(em)) return setError("Please enter a valid email address.");
    if (message.trim().length < 10) return setError("Please tell us a little more (at least 10 characters).");
    setBusy(true);
    setError(null);
    try {
      const res = await api.contact({ name: n, email: em, topic, message: message.trim() });
      setSentId(res.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send your message. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <span className="eyebrow">Support</span>
        <h1>Contact us</h1>
        <p>We usually reply within one working day. For quick answers, check the <Link className="text-link" href="/help">Help centre</Link>.</p>
      </header>

      <div className="contact-layout">
        {sentId ? (
          <div className="panel" role="status">
            <div className="success-head" style={{ textAlign: "left", marginBottom: 0 }}>
              <div className="check" style={{ margin: "0 0 14px" }}><Icon name="check" size={28} strokeWidth={3} /></div>
              <h2 style={{ margin: "0 0 6px" }}>Message sent</h2>
              <p className="muted">Thanks for getting in touch. Your reference is <b style={{ color: "var(--text)" }}>{sentId}</b>. We&apos;ll reply to your email soon.</p>
              <button className="btn ghost" onClick={() => { setSentId(null); setMessage(""); }}>Send another message</button>
            </div>
          </div>
        ) : (
          <form className="panel form-stack" onSubmit={submit} noValidate>
            <div className="form-grid">
              <div>
                <label htmlFor="c-name">Your name</label>
                <input id="c-name" autoComplete="name" value={name || (user?.name ?? "")} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="c-email">Email</label>
                <input id="c-email" type="email" autoComplete="email" value={email || (user?.email ?? "")} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div>
              <label htmlFor="c-topic">What is it about?</label>
              <select id="c-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="c-message">Message</label>
              <textarea id="c-message" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Include your booking ID if your question is about a ticket." />
            </div>
            {error && <div className="error-text" role="alert"><Icon name="alert" size={14} /> {error}</div>}
            <div><button className="btn" disabled={busy}>{busy ? "Sending…" : "Send message"}</button></div>
          </form>
        )}

        <aside className="panel contact-card">
          <h3 style={{ margin: 0 }}>Other ways to reach us</h3>
          <div><Icon name="mail" /><span><b>Email</b><br /><span className="muted">{SITE.supportEmail}</span></span></div>
          <div><Icon name="phone" /><span><b>Phone</b><br /><span className="muted">{SITE.supportPhone}</span></span></div>
          <div><Icon name="clock" /><span><b>Hours</b><br /><span className="muted">{SITE.supportHours}</span></span></div>
        </aside>
      </div>
    </>
  );
}
