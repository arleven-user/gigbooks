import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import Icon, { type IconName } from "@/components/Icon";
import { FEE_RATE } from "@/lib/constants";
import { ORGANIZER_FAQS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "Sell tickets",
  description: "List your concert, comedy show or festival for free. Reserved seating, live sales tracking and gate check-in included.",
};

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: "layers", title: "Reserved seating, built for you", text: "Set ticket tiers, prices, rows and seats per row. We generate an interactive seat map fans can book from." },
  { icon: "zap", title: "Go live in minutes", text: "Save as a draft, preview your page, then publish with one click. Unpublish any time." },
  { icon: "chart", title: "Live sales dashboard", text: "Revenue, seats sold, sales by tier and every booking with contact details, updated in real time." },
  { icon: "shield", title: "No double bookings", text: "Every seat is claimed in a single safe transaction, so two fans can never end up with the same seat." },
  { icon: "scan", title: "Gate check-in", text: "Admit fans by booking ID from any phone or laptop. Used and cancelled tickets are flagged instantly." },
  { icon: "refund", title: "Cancellations handled", text: "Fans can cancel up to 24 hours before the show; seats go straight back on sale." },
];

export default function ForOrganizersPage() {
  const fee = Math.round(FEE_RATE * 100);
  return (
    <>
      <section className="home-hero">
        <span className="eyebrow">For organizers</span>
        <h1>Sell out your next show with <em>GigPass</em>.</h1>
        <p>Everything you need to sell reserved-seat tickets: seat maps, a live sales dashboard and gate check-in. Free to list.</p>
        <div className="actions">
          <Link className="btn large" href="/login?mode=signup&role=organizer">Create organizer account <Icon name="arrow-right" size={16} /></Link>
          <Link className="btn ghost large" href="/login?role=organizer">Sign in</Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Built for live events</h2>
            <p>From the first listing to the last fan through the door.</p>
          </div>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <span className="icon-box"><Icon name={f.icon} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section split">
        <div>
          <span className="eyebrow">Simple pricing</span>
          <h2 style={{ fontSize: 30, margin: "0 0 12px" }}>Free to list. You keep 100% of the ticket price.</h2>
          <p className="muted">
            Fans pay a {fee}% convenience fee at checkout, shown clearly before they pay. There are no setup costs,
            monthly fees or contracts.
          </p>
        </div>
        <div className="price-card">
          <span className="muted">Listing fee</span>
          <div className="big">₹0</div>
          <ul className="check-list">
            <li><Icon name="check" size={16} /> Unlimited events and ticket tiers</li>
            <li><Icon name="check" size={16} /> Reserved seating up to 600 seats per tier</li>
            <li><Icon name="check" size={16} /> Live dashboard and attendee list</li>
            <li><Icon name="check" size={16} /> Gate check-in on any device</li>
          </ul>
          <Link className="btn block" style={{ marginTop: 20 }} href="/login?mode=signup&role=organizer">Get started</Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>How it works</h2></div>
        <div className="how-grid">
          <div className="how-step"><span className="num">STEP 1</span><h3>Create your account</h3><p>Sign up as an organizer with your organization&apos;s name.</p></div>
          <div className="how-step"><span className="num">STEP 2</span><h3>List your event</h3><p>Add details, an image and ticket tiers. Preview it, then publish.</p></div>
          <div className="how-step"><span className="num">STEP 3</span><h3>Sell and check in</h3><p>Watch sales come in on your dashboard and admit fans at the gate.</p></div>
        </div>
      </section>

      <section className="section" style={{ maxWidth: 820 }}>
        <div className="section-head"><h2>Organizer FAQ</h2></div>
        <Faq items={ORGANIZER_FAQS} />
      </section>
    </>
  );
}
