"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="not-found">
      <h1>Oops</h1>
      <h2 style={{ margin: "8px 0" }}>Something went wrong</h2>
      <p className="muted">An unexpected error occurred. Please try again.</p>
      <div className="actions" style={{ justifyContent: "center", marginTop: 20 }}>
        <button className="btn" onClick={reset}>Try again</button>
        <Link className="btn ghost" href="/">Go home</Link>
      </div>
    </div>
  );
}
