import type { Booking } from "@/lib/types";

export default function BookingBadge({ b }: { b: Pick<Booking, "status" | "checkedInAt"> }) {
  if (b.status === "cancelled") return <span className="badge danger">Cancelled</span>;
  if (b.checkedInAt) return <span className="badge neutral">Checked in</span>;
  return <span className="badge ok">Confirmed</span>;
}
