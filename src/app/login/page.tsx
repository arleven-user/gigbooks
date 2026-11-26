"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import Loading from "@/components/Loading";
import { ApiError } from "@/lib/api";
import type { Role } from "@/lib/types";
import { useStore } from "@/store/StoreProvider";

function safeNext(next: string | null, role: Role) {
  const fallback = role === "organizer" ? "/organizer" : "/";
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/login")) return fallback;
  // Don't send a fan into the organizer area or vice versa.
  if (role === "fan" && next.startsWith("/organizer")) return "/";
  if (role === "organizer" && (next.startsWith("/checkout") || next.startsWith("/tickets") || next.endsWith("/seats"))) return "/organizer";
  return next;
}

const BENEFITS: Record<Role, { icon: IconName; title: string; text: string }[]> = {
  fan: [
    { icon: "ticket", title: "Pick your exact seats", text: "See the venue map and choose where you sit." },
    { icon: "zap", title: "Instant e-tickets", text: "Your ticket with QR code is ready the moment you pay." },
    { icon: "refund", title: "Easy cancellations", text: "Cancel up to 24 hours before the show for a refund." },
  ],
  organizer: [
    { icon: "layers", title: "Set up seating in minutes", text: "Create tiers, prices and rows; we draw the seat map." },
    { icon: "chart", title: "Track sales live", text: "See revenue, seats sold and every booking as it happens." },
    { icon: "scan", title: "Fast gate check-in", text: "Admit fans by booking ID; duplicates are blocked." },
  ],
};

function LoginInner() {
  const { ready, user, login, register, toast } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const hintRole = params.get("role") as Role | null;

  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [role, setRole] = useState<Role>(hintRole === "organizer" ? "organizer" : "fan");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(safeNext(next, user.role));
  }, [ready, user, next, router]);

  if (!ready || user) return <Loading />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const u =
        mode === "signin"
          ? await login(email.trim(), password)
          : await register(name.trim(), email.trim(), password, role);
      toast(mode === "signin" ? `Welcome back, ${u.name}!` : `Welcome to GigPass, ${u.name}!`);
      router.replace(safeNext(next, u.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const benefitRole: Role = mode === "signup" ? role : hintRole ?? "fan";

  return (
    <div className="auth-wrap">
      <div className="auth-intro">
        <span className="eyebrow">{benefitRole === "organizer" ? "For organizers" : "For music lovers"}</span>
        <h1>{mode === "signin" ? "Welcome back." : benefitRole === "organizer" ? "Sell out your next show." : "Never miss a show again."}</h1>
        <p className="sub">
          {hintRole === "fan"
            ? "Sign in to pick your seats and complete your booking."
            : hintRole === "organizer"
              ? "Sign in to manage your events and sales."
              : "One account for booking tickets, or for selling them."}
        </p>
        <div className="benefits">
          {BENEFITS[benefitRole].map((b) => (
            <div key={b.title}>
              <span className="icon-box"><Icon name={b.icon} /></span>
              <div><b>{b.title}</b><span>{b.text}</span></div>
            </div>
          ))}
        </div>
      </div>

      <form className="panel auth-card" onSubmit={submit}>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(null); }}>
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(null); }}>
            Create account
          </button>
        </div>

        {mode === "signup" && (
          <>
            <div>
              <label>I want to</label>
              <div className="pay-options" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <button type="button" className={`pay-opt ${role === "fan" ? "active" : ""}`} onClick={() => setRole("fan")}>
                  <Icon name="ticket" size={16} /> Book tickets
                </button>
                <button type="button" className={`pay-opt ${role === "organizer" ? "active" : ""}`} onClick={() => setRole("organizer")}>
                  <Icon name="mic" size={16} /> Sell tickets
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="name">{role === "organizer" ? "Organization name" : "Full name"}</label>
              <input id="name" autoComplete={role === "organizer" ? "organization" : "name"} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
            </div>
          </>
        )}
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <div style={{ position: "relative" }}>
            <input
              id="password"
              type={showPw ? "text" : "password"}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "signup" ? 6 : 1}
              style={{ paddingRight: 70 }}
            />
            <button type="button" className="link-btn" onClick={() => setShowPw((s) => !s)} style={{ position: "absolute", right: 12, top: 13 }}>
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {mode === "signup" && <div className="hint">At least 6 characters.</div>}
        </div>
        {error && <div className="error-text" role="alert"><Icon name="alert" size={14} /> {error}</div>}
        <button className="btn block large" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : `Create ${role === "organizer" ? "organizer" : ""} account`.replace("  ", " ")}
        </button>
        {mode === "signup" && (
          <p className="muted small" style={{ margin: 0, textAlign: "center" }}>
            By creating an account you agree to our <Link className="text-link" href="/terms">Terms</Link> and{" "}
            <Link className="text-link" href="/privacy">Privacy policy</Link>.
          </p>
        )}
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginInner />
    </Suspense>
  );
}
