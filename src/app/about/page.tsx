import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Icon from "@/components/Icon";
import { SITE } from "@/lib/constants";
import { getCities } from "@/lib/server";

export const metadata: Metadata = { title: "About us", description: `${SITE.name} helps fans find live shows and organizers sell reserved-seat tickets.` };

export default async function AboutPage() {
  const cities = await getCities();
  const popular = cities.filter((c) => c.popular).map((c) => c.name);
  return (
    <ContentPage eyebrow="About" title="Live shows, without the queue." intro={`${SITE.name} connects music lovers with the shows they love, and gives organizers simple tools to sell them.`}>
      <h2>What we do</h2>
      <p>
        {SITE.name} is a ticketing platform for concerts, stand-up comedy, DJ nights, festivals and classical performances.
        Fans can find events in their city, choose exact seats on a live seat map and get an e-ticket instantly.
        Organizers can list events for free, set up reserved seating in minutes and track every sale as it happens.
      </p>

      <h2>What we believe</h2>
      <ul>
        <li><b>Clear prices.</b> The convenience fee is shown before you pay. No surprises at checkout.</li>
        <li><b>Your seat is your seat.</b> Our booking system makes double-booking impossible.</li>
        <li><b>Fair cancellations.</b> Plans change, so you can cancel up to 24 hours before most shows.</li>
        <li><b>Organizers first.</b> Free listing, and organizers keep 100% of the ticket price.</li>
      </ul>

      <h2>Where we are</h2>
      <p>We list events in {cities.length || "60+"} cities across India{popular.length ? `, including ${popular.slice(0, -1).join(", ")} and ${popular.at(-1)}` : ""}.</p>

      <div className="actions" style={{ marginTop: 28 }}>
        <Link className="btn" href="/events">Browse events <Icon name="arrow-right" size={16} /></Link>
        <Link className="btn ghost" href="/for-organizers">Sell tickets</Link>
        <Link className="btn ghost" href="/contact">Contact us</Link>
      </div>
    </ContentPage>
  );
}
