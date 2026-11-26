import Link from "next/link";
import type { ApiError } from "@/lib/api";
import Icon from "./Icon";

export default function ErrorState({ error, onRetry, backHref = "/", backLabel = "Back to home" }: {
  error: ApiError;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
}) {
  const offline = error.status === 0;
  return (
    <div className="empty">
      <Icon name={offline ? "globe" : "alert"} size={40} />
      <h3>{offline ? "We can't reach GigPass right now" : error.status === 404 ? "Not found" : "Something went wrong"}</h3>
      <p>{error.message}</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 16 }}>
        {offline && onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
        <Link className="btn ghost" href={backHref}>{backLabel}</Link>
      </div>
    </div>
  );
}
