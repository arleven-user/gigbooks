import type { Metadata } from "next";
import Link from "next/link";
import ContentPage from "@/components/ContentPage";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import { FAN_FAQS, ORGANIZER_FAQS, REFUND_FAQS } from "@/lib/faqs";

export const metadata: Metadata = { title: "Help centre", description: "Answers about booking tickets, cancellations, refunds and selling tickets on GigPass." };

export default function HelpPage() {
  return (
    <ContentPage eyebrow="Help centre" title="How can we help?" intro="Quick answers to the questions we get asked most.">
      <div className="faq-group">
        <h2>Booking tickets</h2>
        <Faq items={FAN_FAQS} />
      </div>
      <div className="faq-group">
        <h2>Cancellations & refunds</h2>
        <Faq items={REFUND_FAQS} />
      </div>
      <div className="faq-group">
        <h2>For organizers</h2>
        <Faq items={ORGANIZER_FAQS} />
      </div>
      <div className="panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: "0 0 4px" }}>Still need help?</h3>
          <p className="muted" style={{ margin: 0 }}>Our support team replies within one working day.</p>
        </div>
        <Link className="btn" href="/contact"><Icon name="message" size={16} /> Contact support</Link>
      </div>
    </ContentPage>
  );
}
