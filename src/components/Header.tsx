"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { nearestCity, readCityCookie, writeCityCookie, type City } from "@/lib/cities";

import { useStore } from "@/store/StoreProvider";
import CategoryLinks, { CategoryLinksFallback } from "./CategoryLinks";
import CityPicker from "./CityPicker";
import Icon from "./Icon";
import Logo from "./Logo";

const EXPLORE_RX = /^\/explore\/([^/?#]+)/;

export default function Header({ cities }: { cities: City[] }) {
  const { user, ready, logout, toast } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [citySlug, setCitySlug] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const autoTried = useRef(false);

  const city = cities.find((c) => c.slug === citySlug) ?? null;
  const isOrg = user?.role === "organizer";

  const chooseCity = useCallback(
    (c: City, how: "manual" | "gps" | "ip", explicit = false) => {
      writeCityCookie(c.slug);
      setCitySlug(c.slug);
      setPickerOpen(false);
      if (how !== "manual") toast(`Showing events in ${c.name}`);
      // Picking a city always opens its page; automatic detection only redirects from the home page.
      if (explicit || pathname === "/" || EXPLORE_RX.test(pathname)) router.push(`/explore/${c.slug}`);
    },
    [pathname, router, toast]
  );

  // Work out the visitor's city: from the URL, a saved choice, GPS (if already allowed), their IP, or ask.
  useEffect(() => {
    if (!cities.length) return;
    const fromUrl = pathname.match(EXPLORE_RX)?.[1];
    if (fromUrl && cities.some((c) => c.slug === fromUrl)) {
      writeCityCookie(fromUrl);
      setCitySlug(fromUrl);
      return;
    }
    const saved = readCityCookie();
    if (saved && cities.some((c) => c.slug === saved)) {
      setCitySlug(saved);
      return;
    }
    // A city in the address (e.g. /events?city=Jodhpur from a shared link) counts as the visitor's choice.
    const fromQuery = new URLSearchParams(window.location.search).get("city");
    const queryCity = fromQuery ? cities.find((c) => c.name === fromQuery) : undefined;
    if (queryCity) {
      writeCityCookie(queryCity.slug);
      setCitySlug(queryCity.slug);
      return;
    }
    if (autoTried.current) return;
    autoTried.current = true;

    (async () => {
      // 1. Precise location, only if the visitor has already granted permission (no prompt).
      try {
        const perm = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
        if (perm?.state === "granted") {
          const pos = await new Promise<GeolocationPosition>((res, rej) =>
            navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000, maximumAge: 600_000 })
          );
          const near = nearestCity(cities, pos.coords.latitude, pos.coords.longitude);
          if (near) return chooseCity(near.city, "gps");
        }
      } catch {
        /* fall through */
      }
      // 2. Approximate location from the IP address (works when hosted on Netlify/Vercel/Cloudflare).
      try {
        const res = await fetch("/api/locate", { cache: "no-store" });
        const data = (await res.json()) as { city: { slug: string } | null };
        const match = data.city && cities.find((c) => c.slug === data.city!.slug);
        if (match) return chooseCity(match, "ip");
      } catch {
        /* fall through */
      }
      // 3. Ask, but only on the home page; elsewhere don't cover the content the visitor came for.
      if (window.location.pathname === "/") setPickerOpen(true);
    })();
  }, [cities, pathname, chooseCity]);

  useEffect(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city.name);
    router.push(`/events${params.size ? `?${params}` : ""}`);
  };

  const onLogout = () => {
    logout();
    toast("You've been signed out");
    router.push("/");
  };

  const signInHref = `/login?next=${encodeURIComponent(pathname)}`;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href={isOrg ? "/organizer" : city ? `/explore/${city.slug}` : "/"} aria-label="GigPass home">
          <Logo />
        </Link>

        <form className="header-search" role="search" onSubmit={onSearch}>
          <Icon name="search" size={18} />
          <input
            id="header-search"
            aria-label="Search events"
            placeholder="Search for concerts, comedy, artists and venues"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>

        <div className="header-actions">
          <button className="city-btn" onClick={() => setPickerOpen(true)} aria-label={`Change city (current: ${city?.name ?? "none"})`}>
            <Icon name="pin" size={16} />
            <span>{city?.name ?? "Select city"}</span>
            <Icon name="chevron-down" size={14} />
          </button>

          {ready &&
            (user ? (
              <div className="account" ref={menuRef}>
                <button className="account-btn" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                  <span className="avatar" aria-hidden>{user.name[0]?.toUpperCase()}</span>
                  <span className="account-name">Hi, {user.name.split(" ")[0]}</span>
                </button>
                {menuOpen && (
                  <div className="menu" role="menu">
                    <div className="menu-head">
                      <b>{user.name}</b>
                      <span>{user.email}</span>
                      <span className="role-tag">{isOrg ? "Organizer" : "Fan"}</span>
                    </div>
                    {isOrg ? (
                      <>
                        <Link role="menuitem" href="/organizer"><Icon name="chart" size={16} /> Dashboard</Link>
                        <Link role="menuitem" href="/organizer/events/new"><Icon name="plus" size={16} /> List an event</Link>
                        <Link role="menuitem" href="/organizer/checkin"><Icon name="scan" size={16} /> Gate check-in</Link>
                      </>
                    ) : (
                      <Link role="menuitem" href="/tickets"><Icon name="ticket" size={16} /> My tickets</Link>
                    )}
                    <Link role="menuitem" href="/account"><Icon name="user" size={16} /> Account settings</Link>
                    <Link role="menuitem" href="/help"><Icon name="message" size={16} /> Help centre</Link>
                    <button role="menuitem" onClick={onLogout}><Icon name="logout" size={16} /> Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link className="btn small" href={signInHref}>Sign in</Link>
            ))}

          <button className="icon-btn" aria-label={drawerOpen ? "Close menu" : "Open menu"} aria-expanded={drawerOpen} onClick={() => setDrawerOpen((o) => !o)}>
            <Icon name={drawerOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav className="subnav" aria-label="Categories">
        <div className="subnav-inner">
          <div className="subnav-left">
            {isOrg ? (
              <>
                <Link href="/organizer" className={pathname === "/organizer" ? "active" : ""}>Dashboard</Link>
                <Link href="/organizer/events/new" className={pathname === "/organizer/events/new" ? "active" : ""}>List an event</Link>
                <Link href="/organizer/checkin" className={pathname === "/organizer/checkin" ? "active" : ""}>Gate check-in</Link>
                <Link href="/events">Browse events</Link>
              </>
            ) : (
              <Suspense fallback={<CategoryLinksFallback />}>
                <CategoryLinks cityName={city?.name ?? null} />
              </Suspense>
            )}
          </div>
          <div className="subnav-right">
            {!isOrg && <Link href="/for-organizers">List your show</Link>}
            {user?.role === "fan" && <Link href="/tickets">My tickets</Link>}
            <Link href="/help">Help</Link>
          </div>
        </div>
      </nav>

      {drawerOpen && (
        <nav className="mobile-nav" aria-label="Menu">
          <button onClick={() => { setDrawerOpen(false); setPickerOpen(true); }}>
            <span><Icon name="pin" size={16} /> {city?.name ?? "Select city"}</span> <Icon name="chevron-right" size={16} />
          </button>
          {user?.role === "fan" && <Link href="/tickets">My tickets <Icon name="chevron-right" size={16} /></Link>}
          {isOrg && <Link href="/organizer">Dashboard <Icon name="chevron-right" size={16} /></Link>}
          <Link href="/events">All events <Icon name="chevron-right" size={16} /></Link>
          {!isOrg && <Link href="/for-organizers">List your show <Icon name="chevron-right" size={16} /></Link>}
          {user ? (
            <>
              <Link href="/account">Account settings <Icon name="chevron-right" size={16} /></Link>
              <button onClick={onLogout}>Sign out</button>
            </>
          ) : (
            <Link href={signInHref}>Sign in <Icon name="chevron-right" size={16} /></Link>
          )}
          <Link href="/help">Help centre <Icon name="chevron-right" size={16} /></Link>
        </nav>
      )}

      {pickerOpen && cities.length > 0 && (
        <CityPicker
          cities={cities}
          current={citySlug}
          canClose={!!citySlug}
          onSelect={(c, how) => chooseCity(c, how, true)}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </header>
  );
}
