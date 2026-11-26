import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import { CANCEL_CUTOFF_HOURS, FEE_RATE, SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Refunds & cancellations" };

export default function RefundPolicyPage() {
  const fee = `${Math.round(FEE_RATE * 100)}%`;
  return (
    <ContentPage eyebrow="Legal" title="Refunds & cancellations" updated="26 November 2026">
      <h2>Cancelling a booking</h2>
      <p>
        You can cancel a confirmed booking up to <b>{CANCEL_CUTOFF_HOURS} hours before the event&apos;s start time</b>.
        Go to <Link href="/tickets">My tickets</Link>, open the booking and choose &ldquo;Cancel booking&rdquo;.
        A booking is cancelled as a whole; individual seats within a booking can&apos;t be cancelled separately.
      </p>
      <p>Bookings can&apos;t be cancelled within {CANCEL_CUTOFF_HOURS} hours of the start time, or after the ticket has been used at the venue.</p>

      <h2>How much is refunded</h2>
      <ul>
        <li>The full ticket price is refunded.</li>
        <li>The {fee} convenience fee is non-refundable.</li>
      </ul>

      <h2>When you&apos;ll receive it</h2>
      <p>Refunds are sent to the original payment method within 5–7 working days. Your bank may take a little longer to show it.</p>

      <h2>Event changes</h2>
      <p>
        If an organizer changes the date, time or venue of an event, the booking stays valid for the new details.
        If the new details don&apos;t work for you, contact us and we&apos;ll help.
      </p>

      <h2>Questions</h2>
      <p>Email {SITE.supportEmail} or use our <Link href="/contact">contact form</Link>, and include your booking ID.</p>
    </ContentPage>
  );
}
