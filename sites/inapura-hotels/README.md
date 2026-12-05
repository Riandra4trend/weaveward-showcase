# Inapura

Inapura is a fictional Indonesian hotel booking platform, built by Weaveward as a portfolio piece. It lists 24 stays across Bali (Ubud, Seminyak, Canggu, Nusa Dua, Uluwatu), Jakarta, Yogyakarta, Bandung, Labuan Bajo, Lombok, Surabaya and Malang. The brand, hotels, people, prices and reviews are invented; the places, airports and landmarks are real. Nothing can be booked or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/inapura-hotels/

## How it improves on the usual booking site

| Agoda-style habit | What Inapura does instead | Where to see it |
|---|---|---|
| Prices without tax until the last step | Every price includes the room rate plus 21 percent tax and service (10 percent service, then 10 percent tax). A per night or total stay switch is remembered on the device | Home receipt card, result cards, hotel rates, booking breakdown |
| Countdown clocks and "booked 12 times today" | No timers at all. "2 left" appears only on rooms whose inventory data (`roomsLeft`) says so, with the source named | Result cards, room cards |
| "Free cancellation" with the date hidden | A three-stage timeline on every rate: free until a date, then a partial charge (first night or half), then no refund, in the hotel's own time zone (WIB or WITA). It is recalculated for the stay you pick, and stages already in the past are dropped | Rate rows, Cancellation section, booking summary, My trips |
| One hotel at a time | Compare up to three hotels or single rooms side by side, with a differences-only toggle | Compare checkboxes on cards and rooms, floating compare tray, `/compare/` |
| Guess which dates are cheaper | A 28-day price calendar on every hotel and a nearby-dates strip on results | Hotel page, results page |
| A single review score | Cleanliness, location, service and value scores, traveller-type filters (family, couple, solo, business) and what guests mention most, including the mixed points | Hotel reviews |
| Filters that lead to zero results | Live counts on every filter option, a price histogram, active filter chips, saved searches and recently viewed hotels in localStorage | Results page, home page |

## Pages

| Path | What it does |
|---|---|
| `/` | Search hero over Padar Island with destination autocomplete (popular destinations, recent hotels), a custom two-month range calendar and a guests and rooms popover; popular destinations bento; honest deals (saver rate against the same room's flexible rate); why Inapura; newsletter with validation |
| `/search/` | Reads `q`, `region`, `area`, `in`, `out`, `adults`, `children`, `rooms` and filter parameters from the URL. List and map split; filters for all-in price, stars, guest score, booking options, property type, area and amenities; sort by recommended, price, score or distance; card photo carousels; full-height filter sheet and list or map toggle on tablets and phones |
| `/hotels/<slug>/` (24) | Gallery mosaic with keyboard and swipe lightbox, overview and key facts, rooms with photos, bed, size and guests, three rate plans (room only or breakfast, refundable or saver, pay now or at the hotel), price calendar, cancellation timeline, location map with nearby landmarks, house policies, review insight, FAQ, similar stays |
| `/compare/` | Side-by-side table of up to three hotels or rooms |
| `/booking/` | Guest details, special requests, arrival time, payment (card with Luhn check, bank virtual account, QRIS or pay at the hotel), price breakdown and cancellation summary, error summary with links to each field |
| `/booking/confirmation/` | Booking id, SVG QR code (qrcode-generator), payment instructions labelled as samples, .ics calendar download, print view and the demo notice |
| `/trips/` | Upcoming, past and cancelled bookings from localStorage; cancelling shows the refund for today's stage before confirming |
| `/destinations/` and `/destinations/<slug>/` (8) | Guides with top-rated hotels, areas, month-by-month best time to visit, getting there, local tips and FAQ |
| `/help/` | Searchable help centre FAQ and contact options |

`/booking/`, `/booking/confirmation/` and `/trips/` pass `noindex`, are excluded from the sitemap (`PRIVATE_PAGES` in `astro.config.mjs`) and are disallowed in `robots.txt`.

## The map

The results and hotel maps are Inapura's own SVG, not tiles: coastlines of Java, Madura, Bali, Nusa Penida, Lombok, the Gili islands, Sumbawa, Komodo, Rinca and western Flores were traced by hand from coordinates (`src/lib/geo.ts`) and smoothed with Catmull-Rom curves. One projection serves every zoom level, so price pins, labels, roads and volcano markers always line up. The map pans by drag, zooms with the wheel, pinch or buttons, clusters pins by destination when zoomed out, and syncs with the list both ways (hovering a card highlights its pin; clicking a pin scrolls to and flashes the card, and opens a mini card). No third-party requests are made.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` with a unique title, description, canonical URL, Open Graph and Twitter tags, robots meta and one JSON-LD `@graph` that always contains the `TravelAgency` and the `WebSite` with a `SearchAction` pointing at `/search/?q=`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of destination guides |
| Search | `SearchResultsPage` whose `mainEntity` is an `ItemList` of hotels, `BreadcrumbList` |
| Hotel | `WebPage`, `BreadcrumbList`, `Hotel` (address, geo, `starRating`, `amenityFeature`, `checkinTime`, `checkoutTime`, `aggregateRating` out of 10, `Review`s, `makesOffer` with an `Offer` per room and rate whose `priceSpecification` is a per-night `UnitPriceSpecification` including tax), one `HotelRoom` per room (bed, occupancy, floor size), `FAQPage` |
| Destination guide | `WebPage`, `BreadcrumbList`, `TouristDestination` (geo, areas, hotels), `ItemList`, `FAQPage` |
| Destinations index | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| Help | `WebPage`, `FAQPage`, `BreadcrumbList` |
| Compare, trips, confirmation | `WebPage`, `BreadcrumbList` |
| Booking | `CheckoutPage`, `BreadcrumbList` |

`/llms.txt` summarises the business and its key facts (all-in pricing, cancellation stages, payment methods, honesty rules, support hours) and links every destination and hotel with a one-line description. `/llms-full.txt` carries the full text of every destination guide, every hotel (rooms, prices, policies, landmarks) and the help centre, generated from the same data files the pages use (`src/data/llms.ts`). `robots.txt` names the search and AI crawlers explicitly and points at `sitemap-index.xml`.

## Stack

- Astro 7, static output, TypeScript strict
- Hand-written CSS with design tokens in `src/styles/global.css`: Onest Variable (Fontsource), fluid type with `clamp()`, a 4 px spacing scale, radii, three elevations and 150 to 400 ms motion that respects `prefers-reduced-motion`
- Small vanilla TypeScript modules in `src/scripts/` (search box, results, map, hotel, booking) and inline page scripts
- `lucide-static` for one consistent outline icon set, `qrcode-generator` for the confirmation QR code
- `localStorage` for the compare list, recently viewed hotels, saved searches, price view and demo bookings (`src/lib/store.ts`)
- Pricing, nightly rate variation (weekends, school holidays, year end, Lebaran), rate plans and cancellation stages live in one module (`src/lib/pricing.ts`) shared by the static pages and the browser, so a price on a card is the price at booking

## Data

- `src/data/hotels.ts`: 24 hotels with rooms, rates, policies, landmarks, reviews and FAQs
- `src/data/destinations.ts`: 8 destinations with areas, best time to visit, getting there, tips and FAQs
- `src/data/help.ts`: help centre content

## Photos

45 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and served by Astro as responsive AVIF and WebP. Hotel photos are reused across properties of the same style (rooms, bathrooms, breakfasts), while each hotel has its own cover. Credits with Pexels ids are in `src/data/photo-credits.json`.

## Commands

From the repository root:

```sh
npm run dev -w sites/inapura-hotels      # http://127.0.0.1:4406/weaveward-showcase/inapura-hotels/
npm run check -w sites/inapura-hotels
npm run build -w sites/inapura-hotels
node scripts/qa.mjs inapura-hotels
```
