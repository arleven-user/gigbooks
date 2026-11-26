import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <ContentPage eyebrow="Legal" title="Privacy policy" updated="26 November 2026">
      <p>This policy explains what personal data {SITE.name} collects, why, and the choices you have.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Account details:</b> your name, email address and a securely hashed password.</li>
        <li><b>Booking details:</b> the name, email and phone number you enter at checkout, the seats you book and the amount paid.</li>
        <li><b>Support messages:</b> anything you send us through the contact form.</li>
      </ul>
      <p>We don&apos;t store card numbers, CVVs or UPI PINs. We only record which payment method you used.</p>

      <h2>How we use it</h2>
      <ul>
        <li>To create your tickets, let you manage bookings and process cancellations and refunds.</li>
        <li>To let the event&apos;s organizer verify tickets at the venue and contact attendees about changes to the event.</li>
        <li>To answer support requests and keep the service secure.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        When you book, the organizer of that event receives your name, email, phone number and seat details.
        We don&apos;t sell your personal data.
      </p>

      <h2>How long we keep it</h2>
      <p>We keep booking records for as long as needed for accounting and legal purposes, and account data until you ask us to delete your account.</p>

      <h2>Your rights</h2>
      <p>You can view and update your name in Account settings. To access, correct or delete your data, email {SITE.supportEmail}.</p>

      <h2>Cookies and storage</h2>
      <p>We store your sign-in session and your seat selection during checkout in your browser. We don&apos;t use advertising cookies.</p>

      <h2>Contact</h2>
      <p>For privacy questions, email {SITE.supportEmail}.</p>
    </ContentPage>
  );
}
