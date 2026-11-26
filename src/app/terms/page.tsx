import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { MAX_SEATS, SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <ContentPage eyebrow="Legal" title="Terms of use" updated="26 November 2026">
      <p>
        These terms apply to everyone who uses {SITE.name}: fans who book tickets and organizers who list events.
        By creating an account or booking a ticket you agree to them.
      </p>

      <h2>1. Accounts</h2>
      <p>You must give accurate details and keep your password safe. You&apos;re responsible for activity on your account. You must be 18 or older to create an account, or have permission from a parent or guardian.</p>

      <h2>2. Booking tickets</h2>
      <ul>
        <li>A booking is confirmed only when you see the confirmation page and the ticket appears under My tickets.</li>
        <li>You can book up to {MAX_SEATS} seats per booking. Tickets are for personal use and may not be resold for profit.</li>
        <li>Prices are set by organizers. A convenience fee is added at checkout and shown before you pay.</li>
        <li>Each ticket can be used for entry once. Venue staff may refuse entry for duplicated or altered tickets.</li>
      </ul>

      <h2>3. Cancellations and refunds</h2>
      <p>Cancellations and refunds are covered by our <Link href="/refund-policy">Refunds & cancellations policy</Link>.</p>

      <h2>4. Organizers</h2>
      <ul>
        <li>Organizers are responsible for their events, including accuracy of listings, licences, permissions, venue safety and age restrictions.</li>
        <li>Once tickets are sold, the seating layout of an event can&apos;t be changed, so that fans keep the seats they paid for.</li>
        <li>Organizers must handle attendee data in line with our <Link href="/privacy">Privacy policy</Link> and applicable law.</li>
      </ul>

      <h2>5. Event entry</h2>
      <p>Entry is subject to the venue&apos;s rules, including security checks and age limits. {SITE.name} isn&apos;t responsible for the conduct of an event, which is the organizer&apos;s responsibility.</p>

      <h2>6. Acceptable use</h2>
      <p>Don&apos;t misuse the service: no automated bulk buying, scraping, fraud, or attempts to interfere with the platform.</p>

      <h2>7. Liability</h2>
      <p>To the extent permitted by law, {SITE.name}&apos;s liability for any booking is limited to the amount you paid for it.</p>

      <h2>8. Changes to these terms</h2>
      <p>We may update these terms. We&apos;ll change the date above, and significant changes will be highlighted on the site.</p>

      <h2>9. Contact</h2>
      <p>Questions about these terms? Email {SITE.supportEmail}.</p>
    </ContentPage>
  );
}
