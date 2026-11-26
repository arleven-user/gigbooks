import type { FaqItem } from "@/components/Faq";
import { CANCEL_CUTOFF_HOURS, FEE_RATE, HOLD_SECONDS, MAX_SEATS, SITE } from "./constants";

const fee = `${Math.round(FEE_RATE * 100)}%`;

export const FAN_FAQS: FaqItem[] = [
  { q: "How do I book tickets?", a: `Open an event, tap "Book tickets", pick your seats on the seat map and pay. Your e-ticket appears straight away under My tickets.` },
  { q: "How many tickets can I buy at once?", a: `Up to ${MAX_SEATS} seats per booking. If you need more for a group, make a second booking or contact us.` },
  { q: "How long are my seats held while I pay?", a: `We hold your selected seats for ${HOLD_SECONDS / 60} minutes. If the timer runs out, the seats are released and you'll need to select them again.` },
  { q: "What is the convenience fee?", a: `A ${fee} fee is added to the ticket price at checkout to cover payment processing and support. It's shown clearly before you pay.` },
  { q: "Do I need to print my ticket?", a: "No. Show the e-ticket (booking ID and QR code) on your phone at the venue entrance. You can also print it from the ticket page if you prefer." },
  { q: "Where do I find my ticket and receipt?", a: "Open the booking under My tickets. You can download the e-ticket and the payment receipt as PDFs, and resend them to your email or WhatsApp from the same page." },
  { q: "Can I choose exact seats?", a: "Yes. Every event has a live seat map. Green seats are available; grey seats are already sold." },
];

export const REFUND_FAQS: FaqItem[] = [
  { q: "Can I cancel my booking?", a: `Yes, up to ${CANCEL_CUTOFF_HOURS} hours before the show starts. Open the ticket under My tickets and choose "Cancel booking".` },
  { q: "How much will I get back?", a: `The full ticket price is refunded. The ${fee} convenience fee is non-refundable.` },
  { q: "When will I receive my refund?", a: "Refunds go back to your original payment method within 5–7 working days." },
];

export const ORGANIZER_FAQS: FaqItem[] = [
  { q: "How do I start selling tickets?", a: "Create a free organizer account, add your event with ticket tiers and seating, then publish it. It goes on sale immediately." },
  { q: "What does it cost?", a: `Listing is free. Fans pay a ${fee} convenience fee on top of your ticket price, so you keep 100% of the ticket price.` },
  { q: "Can I edit an event after tickets are sold?", a: "Yes: title, description, date, venue and prices can all be changed. The seating layout is locked once seats are sold, so nobody loses their seat." },
  { q: "How do I check people in at the gate?", a: "Open Gate check-in from your dashboard and enter the booking ID from the fan's e-ticket. Each ticket can only be admitted once." },
  { q: "Who do I contact for help?", a: `Email ${SITE.supportEmail} or use the contact form. We reply within one working day.` },
];
