# GigPass

A ticketing platform for concerts, comedy, DJ nights, festivals and classical shows, built with **Next.js 15 (App Router), React 19 and TypeScript**.

- **Fans** discover events, pick exact seats on a seat map, check out, get an e-ticket and can cancel up to 24 hours before the show.
- **Organizers** list events with ticket tiers and reserved seating, publish or keep drafts, track sales and check fans in at the gate.

Data comes from the **GigPass API** (FastAPI + MongoDB) in `../bookingplatform-backend`.

## Run it

1. Start the backend (see `../bookingplatform-backend/README.md`) so it's running at http://localhost:8000.
2. Start the frontend:

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                  # http://localhost:3000
```

The database starts empty: create an organizer account at `/login?mode=signup`, list an event, then sign up as a fan to book it.

Run only **one** `npm run dev` per folder: two dev servers share the `.next` folder and corrupt it.
To check a production build while the dev server runs, build into another folder:
`NEXT_DIST_DIR=.next-build npx next build` (PowerShell: `$env:NEXT_DIST_DIR=".next-build"; npx next build`).

## Pages

| URL | Who | What |
| --- | --- | --- |
| `/` | everyone | Home: search, trending, this week, categories, how it works |
| `/events` | everyone | All events: search, city, date, price, category, sort (filters live in the URL) |
| `/events/[id]` | everyone | Event details, good-to-know, venue, FAQs, tickets, related events |
| `/login` | everyone | Sign in / create a fan or organizer account (`?mode=signup`) |
| `/events/[id]/seats` | fan | Seat map, up to 10 seats |
| `/checkout` | fan | Contact + payment, 8-minute seat hold |
| `/tickets` | fan | Bookings: upcoming / past / cancelled |
| `/tickets/[id]` | fan | E-ticket with QR, print, cancel booking |
| `/account` | signed in | Profile name, change password, sign out |
| `/organizer` | organizer | Dashboard: stats + all events |
| `/organizer/checkin` | organizer | Gate check-in by booking ID |
| `/organizer/events/new` | organizer | Create an event |
| `/organizer/events/[id]` | organizer | Sales by tier + bookings with status |
| `/organizer/events/[id]/edit` | organizer | Edit, unpublish or delete |
| `/for-organizers` | everyone | "Sell tickets" landing page |
| `/about`, `/contact`, `/help` | everyone | Company, contact form, FAQ |
| `/terms`, `/privacy`, `/refund-policy` | everyone | Legal pages |

## Project structure

```
src/
  app/            routes (one folder per page)
  components/     Header, Footer, Icon, Poster, EventCard, SeatMap, EventForm, Stepper, Faq…
  lib/api.ts      every API call (one place to change URLs / auth)
  lib/useApi.ts   small data-loading hook (loading / error / reload)
  lib/constants   site details (support email/phone), categories, cities, business rules
  lib/faqs.ts     FAQ text used on Help, event and organizer pages
  store/          StoreProvider: signed-in user (JWT), seat selection for checkout, toasts
```

## Location & city pages

- Every city has a home page at `/explore/<city>` (e.g. `/explore/jodhpur`), rendered on the server for SEO.
  The city list (61 Indian cities with coordinates) comes from the API (`GET /api/cities`).
- First visit: the header picks the visitor's city automatically, in this order:
  1. precise location, if the browser has already allowed it (no prompt);
  2. the visitor's IP location via `/api/locate`, which reads the geo headers Netlify (`x-nf-geo`), Vercel or Cloudflare add.
     This only works when hosted; on localhost it returns nothing;
  3. otherwise the city picker opens (search, "Detect my location" using GPS, popular cities, all cities).
- The chosen city is saved in the `gp_city` cookie; returning visitors to `/` are redirected to their city.
- Cities without events show the nearest cities that have events.

## SEO

- Server-rendered city and event pages with unique titles, descriptions and canonical URLs.
- `schema.org` structured data: `Event` (with offers and venue) on event pages, `ItemList` + `BreadcrumbList` on city pages,
  `WebSite` with search box and `Organization` site-wide.
- Share images for every event (`/events/<id>/opengraph-image`), Open Graph and Twitter cards.
- `/sitemap.xml` (static pages, all cities, all live events; refreshed hourly) and `/robots.txt` (private pages excluded).
- After going live, add the site to Google Search Console and submit `https://<your-domain>/sitemap.xml`.

## Environment variables

| Variable | Where it's used | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser calls to the API | `https://api.yourdomain.in` |
| `API_URL` (optional) | Server-side calls to the API (defaults to `NEXT_PUBLIC_API_URL`) | internal URL |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, share links | `https://www.yourdomain.in` |

## Before going live

- Replace the placeholder support email, phone and hours in `src/lib/constants.ts` (`SITE`).
- Have the Terms, Privacy and Refund pages reviewed for your business.
- Payments run in **test mode** (no money is charged). Connect a payment gateway (e.g. Razorpay) before selling real tickets.
- Host the backend and MongoDB, set `NEXT_PUBLIC_API_URL` in Netlify to the API URL, then redeploy.
