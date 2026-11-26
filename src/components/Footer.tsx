import Link from "next/link";
import type { City } from "@/lib/cities";
import { CATEGORIES, SITE } from "@/lib/constants";
import Logo from "./Logo";

export default function Footer({ cities }: { cities: City[] }) {
  const sorted = [...cities].sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <div className="footer-cta-inner">
          <span>List your show on {SITE.name}. Free to list, sell out faster.</span>
          <Link className="btn small" href="/for-organizers">Contact today</Link>
        </div>
      </div>
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo />
          <p>{SITE.tagline}. Pick your exact seat and get your e-ticket instantly.</p>
          <p className="small">
            {SITE.supportEmail}
            <br />
            {SITE.supportPhone} · {SITE.supportHours}
          </p>
        </div>
        <div>
          <h4>Discover</h4>
          <Link href="/events">All events</Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/events?category=${encodeURIComponent(c)}`}>{c}</Link>
          ))}
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/about">About us</Link>
          <Link href="/for-organizers">Sell tickets</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/help">Help centre</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link href="/terms">Terms of use</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/refund-policy">Refunds & cancellations</Link>
        </div>
      </div>
      {sorted.length > 0 && (
        <div className="footer-cities">
          <h4>Events in your city</h4>
          <div className="footer-city-links">
            {sorted.map((c) => (
              <Link key={c.slug} href={`/explore/${c.slug}`}>Events in {c.name}</Link>
            ))}
          </div>
        </div>
      )}
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
        <span>Prices in INR, inclusive of applicable taxes.</span>
      </div>
    </footer>
  );
}
