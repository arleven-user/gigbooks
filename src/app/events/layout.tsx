import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: { default: "All events", template: `%s | ${SITE.name}` },
  description: "Browse upcoming concerts, comedy shows, DJ nights, festivals and classical performances.",
  alternates: { canonical: "/events" },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
