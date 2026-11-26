"use client";

import EventForm from "@/components/EventForm";
import RequireRole from "@/components/RequireRole";

export default function NewEventPage() {
  return (
    <RequireRole role="organizer">
      <EventForm />
    </RequireRole>
  );
}
