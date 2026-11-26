"use client";

import Link from "next/link";
import { useRef } from "react";
import Icon from "./Icon";

/** Horizontally scrolling row with a heading, "See all" link and scroll arrows. */
export default function Rail({
  title,
  subtitle,
  seeAllHref,
  children,
}: {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <section className="rail">
      <div className="rail-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="rail-tools">
          {seeAllHref && <Link className="text-link" href={seeAllHref}>See all <Icon name="chevron-right" size={16} /></Link>}
          <button className="rail-arrow" onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`}><Icon name="arrow-left" size={16} /></button>
          <button className="rail-arrow" onClick={() => scroll(1)} aria-label={`Scroll ${title} right`}><Icon name="arrow-right" size={16} /></button>
        </div>
      </div>
      <div className="rail-track" ref={ref}>{children}</div>
    </section>
  );
}
