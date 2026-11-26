"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Loading from "@/components/Loading";
import { api, ApiError } from "@/lib/api";
import { useStore } from "@/store/StoreProvider";

function ProfileForm() {
  const { user, updateUser, toast } = useStore();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Name must be at least 2 characters.");
    setSaving(true);
    setError(null);
    try {
      updateUser(await api.updateProfile(name.trim()));
      toast("Profile updated");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form-stack" onSubmit={save}>
      <h3 style={{ margin: 0 }}>Profile</h3>
      <div>
        <label htmlFor="acc-name">{user.role === "organizer" ? "Organization name" : "Full name"}</label>
        <input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        {user.role === "organizer" && <div className="hint">Shown on your event pages as &ldquo;Presented by&rdquo;.</div>}
      </div>
      <div>
        <label htmlFor="acc-email">Email</label>
        <input id="acc-email" value={user.email} readOnly />
        <div className="hint">Your sign-in email can&apos;t be changed here. Contact support if you need to update it.</div>
      </div>
      {error && <div className="error-text" role="alert"><Icon name="alert" size={14} /> {error}</div>}
      <div><button className="btn" disabled={saving || name.trim() === user.name}>{saving ? "Saving…" : "Save changes"}</button></div>
    </form>
  );
}

function PasswordForm() {
  const { toast } = useStore();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 6) return setError("New password must be at least 6 characters.");
    if (next !== confirm) return setError("New passwords don't match.");
    setSaving(true);
    setError(null);
    try {
      await api.changePassword(current, next);
      setCurrent(""); setNext(""); setConfirm("");
      toast("Password changed");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't change your password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form-stack" onSubmit={save}>
      <h3 style={{ margin: 0 }}>Change password</h3>
      <div>
        <label htmlFor="pw-current">Current password</label>
        <input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      </div>
      <div className="form-grid">
        <div>
          <label htmlFor="pw-new">New password</label>
          <input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={6} />
        </div>
        <div>
          <label htmlFor="pw-confirm">Confirm new password</label>
          <input id="pw-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </div>
      </div>
      {error && <div className="error-text" role="alert"><Icon name="alert" size={14} /> {error}</div>}
      <div><button className="btn" disabled={saving || !current || !next}>{saving ? "Updating…" : "Update password"}</button></div>
    </form>
  );
}

export default function AccountPage() {
  const { ready, user, logout, toast } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=%2Faccount");
  }, [ready, user, router]);

  if (!ready || !user) return <Loading />;

  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <header className="page-head">
        <h1>Account settings</h1>
        <p>Signed in as {user.email} · <span className="role-tag">{user.role === "organizer" ? "Organizer" : "Fan"}</span></p>
      </header>
      <div style={{ display: "grid", gap: 20 }}>
        <ProfileForm />
        <PasswordForm />
        <div className="panel">
          <h3>{user.role === "organizer" ? "Organizer tools" : "Your bookings"}</h3>
          <div className="actions">
            {user.role === "organizer" ? (
              <>
                <Link className="btn ghost" href="/organizer"><Icon name="chart" size={16} /> Dashboard</Link>
                <Link className="btn ghost" href="/organizer/checkin"><Icon name="scan" size={16} /> Gate check-in</Link>
              </>
            ) : (
              <Link className="btn ghost" href="/tickets"><Icon name="ticket" size={16} /> My tickets</Link>
            )}
            <Link className="btn ghost" href="/help"><Icon name="message" size={16} /> Help centre</Link>
            <button
              className="btn danger"
              onClick={() => {
                logout();
                toast("You've been signed out");
                router.push("/");
              }}
            >
              <Icon name="logout" size={16} /> Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
