# Jelajah Trips

A Weaveward concept site for an Indonesian tours and activities marketplace that works with local operators. 20 experiences in nine destinations (Labuan Bajo and Komodo, Bromo and Ijen, Yogyakarta, Bali, Raja Ampat, Lake Toba, Tana Toraja, Lombok and the Gilis, Jakarta), run by nine fictional operators. Every brand, person, price and review is fictional, and no booking or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/jelajah-trips/

## What makes it better than the big booking sites

| Problem on most OTAs | What Jelajah shows instead |
|---|---|
| A low headline price, then service fee, tax and park tickets added at checkout or on the day | Per-person prices that already include the operator, tax, entrance and park fees and the service fee. The home page puts two receipts side by side to make the point |
| "Included" hidden in a long description | A two-column included and not included list on every trip, down to the pony ride at Bromo and the Kintamani road fee |
| Pickup "from most hotels" | A pickup checker: type a hotel or area and see the pickup time and any fee, or a clear "we don't pick up there" with the meeting point instead |
| Fake urgency ("only 2 left!") | A calendar with seats left per departure and the price for each date (weekend, high season and year-end peaks are marked). The numbers come from one deterministic departure list, so the listing, the calendar, the planner and the checkout always agree |
| Saved trips that are just a list | A trip planner that lays saved trips out in days on hour strips, warns about overlaps, travel time between islands, sold-out or closed departures and short nights, totals the cost for the group and exports an .ics file |
| Little to go on before you commit | Difficulty with a reason, accessibility notes and what to bring on every trip |
| Anonymous suppliers | Operator profiles: founder, base, guides, languages, response time and how they work |

## Pages

| Path | What it does |
|---|---|
| `/` | Hero search (destination, date, travellers), categories, route map of the nine destinations, trips of the season with the reason, a Bromo hour-by-hour timeline, why Jelajah with the price receipts, planner teaser, reviews |
| `/destinations/` and `/destinations/<slug>/` | Nine destination guides: quick facts, month-by-month best season bar, getting there, where to stay, top experiences, operators and FAQ |
| `/experiences/` | All trips with search, sort and filters (date with seats for the group, destination, category, duration, price, rating, language, small group or private, free cancellation, pickup included). Filters live in a sticky side panel on laptops and in a dialog sheet on iPad and mobile; the state is kept in the URL |
| `/experiences/<slug>/` | Gallery with rounded masks and stickers, overview answer, highlights, itinerary timeline with stops and times, schematic SVG route map with an OpenStreetMap link and attribution, included and excluded, meeting point and pickup checker, availability calendar with time slots and per-date prices, adult, child and infant pricing, add-ons, cancellation timeline with real cut-off times for the chosen departure, difficulty, accessibility, what to bring, operator card, reviews with a rating histogram, FAQ, related trips and a sticky Book bar on iPad and mobile |
| `/operators/` and `/operators/<slug>/` | Operator profiles and the trips each one runs |
| `/planner/` | The trip planner described above, with auto-arrange along a west-to-east route and a sample Java week |
| `/wishlist/` | Saved trips with next open date and seats left |
| `/checkout/` | Lead traveller, names for every traveller, pickup area and hotel, requests, payment by card (Luhn and expiry checks), bank virtual account, QRIS or e-wallet; inline errors plus an error summary; a final seats check before confirming |
| `/checkout/confirmation/` | The voucher with an SVG QR code, meeting or pickup details, payment status (virtual account number, QRIS code or e-wallet request), what to bring, cancellation deadline, .ics export, print styles and the demo notice |
| `/help/` | Grouped FAQ with contact details |

State lives in `localStorage`: saved trips (`jelajah:saved`), the plan, the booking draft and the last booking.

## Search and AI discovery

- Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` with a unique title, description, canonical, Open Graph and Twitter tags and robots meta
- The layout adds the `TravelAgency` (with opening hours, payment methods and the destinations served) and `WebSite` with a `SearchAction` that points at `/experiences/?q=`
- Home: `WebPage` and an `ItemList` of trips of the season
- Destinations: `CollectionPage`, `BreadcrumbList`, `ItemList`
- Destination guide: `WebPage`, `BreadcrumbList`, `TouristDestination` with `TouristAttraction` entries drawn from the itineraries, an `ItemList` of trips and `FAQPage`
- Experiences: `CollectionPage` and `SearchResultsPage`, `BreadcrumbList`, `ItemList`
- Experience detail: `ItemPage`, `BreadcrumbList`, one node typed `TouristTrip` and `Product` with an itinerary `ItemList` of `TouristAttraction` places, an `Offer` per participant type (adult, child, infant) with a per-person `UnitPriceSpecification`, the operator as `provider`, `AggregateRating` and `Review`, plus `FAQPage` generated from the same data the page shows
- Operators: `AboutPage` with a `LocalBusiness` and `AggregateRating`; the index is a `CollectionPage`
- Help: `FAQPage`
- Planner, saved trips, checkout and confirmation pass `noindex` and are excluded from the sitemap through `PRIVATE_PAGES` in `astro.config.mjs`; `robots.txt` disallows them
- `llms.txt` summarises prices, cancellation, weather, availability, payment and support, and links every destination, trip and operator with a one-line description. `llms-full.txt` carries the full text of the home page, every destination guide, every trip (itinerary, included, pickup areas, what to bring, accessibility, FAQ), every operator and the help centre, generated from the same data files

## Design

- Palette: jungle `#123D2E`, sunrise `#F26B1D`, sand `#F5EFE4`, sky `#CFE8F5` accents, ink `#14201B`, muted `#4E5A53` (6.3:1 on sand) and sunrise ink `#A8430B` for small orange text (5.3:1 on sand)
- Type: Bricolage Grotesque (display, slightly condensed) and Inter (body), self-hosted with Fontsource, fluid `clamp()` scale
- 4 and 8 px spacing scale, radii from 8 to 32 px plus arch masks, three elevation levels, motion between 150 and 400 ms with an ease-out curve; reveal-on-scroll is skipped when reduced motion is requested
- Motifs: sticker badges (Small group, Free cancellation, Pickup included), dashed route lines, arch and leaf-shaped image masks, itinerary timelines and a dotted Indonesia route map
- One icon set: Lucide, inlined as SVG from `src/data/icons.ts`

## Stack

Astro 7 (static), TypeScript, hand-written CSS with custom properties, `astro:assets` for AVIF and WebP, `qrcode-generator` for the voucher and QRIS codes, vanilla TypeScript modules for the filters, calendar, pickup checker, planner and checkout. The Indonesia outline is simplified from Natural Earth (public domain).

## Photos

44 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs`; ids and pages are listed in `src/data/photo-credits.json`. Alt text for each is in `src/data/photos.ts`.

## Commands

```sh
npm run dev -w sites/jelajah-trips     # http://127.0.0.1:4407/weaveward-showcase/jelajah-trips/
npm run check -w sites/jelajah-trips
npm run build -w sites/jelajah-trips
node scripts/qa.mjs jelajah-trips
```
