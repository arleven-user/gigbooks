import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact us", description: "Get help with a booking, a refund or selling tickets on GigPass." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
