"use client";

import { useParams } from "next/navigation";
import ErrorState from "@/components/ErrorState";
import EventForm from "@/components/EventForm";
import Loading from "@/components/Loading";
import RequireRole from "@/components/RequireRole";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useStore } from "@/store/StoreProvider";

function Edit() {
  const { id } = useParams<{ id: string }>();
  const { user } = useStore();
  const { data: ev, error, loading, reload } = useApi(() => api.getEvent(id), [id]);

  if (error) return <ErrorState error={error} onRetry={reload} backHref="/organizer" backLabel="Back to dashboard" />;
  if (loading || !ev) return <Loading />;
  if (ev.organizerId !== user?.id) {
    return <ErrorState error={new ApiError(404, "Event not found.")} backHref="/organizer" backLabel="Back to dashboard" />;
  }
  // key forces a fresh form if the user navigates between events
  return <EventForm key={ev.id} existing={ev} />;
}

export default function EditEventPage() {
  return (
    <RequireRole role="organizer">
      <Edit />
    </RequireRole>
  );
}
