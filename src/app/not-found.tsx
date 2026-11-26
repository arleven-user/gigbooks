import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <h2 style={{ margin: "8px 0" }}>This page has left the stage</h2>
      <p className="muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <div className="actions" style={{ justifyContent: "center", marginTop: 20 }}>
        <Link className="btn" href="/events">Browse events</Link>
        <Link className="btn ghost" href="/">Go home</Link>
      </div>
    </div>
  );
}
