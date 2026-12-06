# Arunika Residences

A Weaveward concept site for a fictional premium residential tower in BSD City, Tangerang Selatan: 26 floors, 164 residences from a 45 m² one bedroom to four 236 m² penthouses, sold off-plan by the fictional PT Lintang Graha Properti for handover in Q4 2028. Every brand, person, unit, price and sales status is invented, and no enquiry, booking or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/arunika-residences/

## Pages and features

| Path | What it does |
|---|---|
| `/` | Night-blue hero with the floor picker on the tower photo: hover, tap or drag the tower (or focus it and use the arrow keys, Page Up, Page Down, Home and End) to light one floor with a glowing band; a leader line runs to the panel listing every residence on that level with size, price and status. Then key facts, highlights (location, facilities, sustainability stated as design features), unit types, travel times, payment plans and a validated register interest form |
| `/residences/` | Five unit types with floor plans drawn in SVG from room data (labels, room dimensions, glazing, entry and north arrow), sizes, price from, views and features; a compare tray stores up to three types in `localStorage` and opens a side by side table |
| `/availability/` | Unit finder: a stacking plan of floors by positions coloured available, reserved and sold from data; filters for bedrooms, level range, view and price (side panel on laptop, sheet on iPad and phone) kept in the URL; sorted available matches with an empty state; a unit drawer with the plan, its position on the floor plate, orientation, views, price per m², four payment plans with a breakdown, similar available units and "Request this unit" |
| `/calculator/` | KPR simulator: price, down payment, tenor of 5 to 25 years, a fixed rate for 1 to 5 years then a floating rate; both instalments, total interest, suggested income, an SVG amortisation chart and a year by year table, with a note that bank terms vary |
| `/location/` | Illustrated SVG area map with the toll road, KRL line, lake park and 14 landmarks; category filters, pins and a synced list with drive or walk times |
| `/facilities/` | Podium levels, a photo gallery with a lightbox (arrow keys, swipe, focus return), every facility and opening hours |
| `/progress/` | Progress meter, current stage and nine milestones from March 2026 to Q4 2028, site log and buyer protections |
| `/visit/` | Gallery visit or video call, a date strip (Mondays closed for the gallery), free and booked slots, contact details with inline errors and an error summary; carries a unit requested from the finder |
| `/visit/confirmation/` | Reference, date, time, place, requested unit, an `.ics` calendar file, next steps and the demo notice; `noindex` and excluded from the sitemap |
| `/developer/` | The fictional developer's story, track record and project team |
| `/faq/` | Purchase steps, PPN, BPHTB with a worked example, PPJB and strata title in general terms, KPR inden and handover |

### How the floor picker is mapped

`src/data/tower.ts` holds the slab lines measured on the hero photo (`src/assets/photos/tower-dusk.jpg`, 2000 x 2667 px) from the roof of level 26 down to level 5. The facade curves away from the camera, so each line sags towards the edges; `slabY()` models that curve and `floorBandPath()` builds each band from two curved lines. The SVG overlay uses the photo's own pixel coordinates through its `viewBox`, so the bands stay registered at every width.

## Search and AI discovery

- `BaseLayout` renders `SeoHead` from `@showcase/seo` with a unique title, description, canonical, Open Graph and robots tags, and one JSON-LD `@graph` per page
- Every page carries `RealEstateAgent` (the marketing gallery, with address, geo and opening hours) and `WebSite`; inner pages add `BreadcrumbList`
- Home: `WebPage`, `ApartmentComplex` with address, geo, unit counts and amenities, one `Apartment` per unit type with `floorSize` (`QuantitativeValue`, `unitCode` MTK), `numberOfRooms` and an `Offer`, and an `ItemList`
- Residences: `CollectionPage`, `ItemList`, `ApartmentComplex`, `Apartment` with `Offer`; unit finder: `CollectionPage` and `AggregateOffer`; calculator: `WebApplication`; location: a `Place` per landmark; facilities: `ImageGallery`; progress: `ItemList` of milestones; visit: `ContactPage` and an `Event` for the show suite preview weekends; developer: `AboutPage` and `Organization`; FAQ: `FAQPage`
- `robots.txt` names search and AI crawlers (`robotsTxt`), `sitemap-index.xml` comes from `@astrojs/sitemap` with `/visit/confirmation/` excluded through `PRIVATE_PAGES`
- `llms.txt` and `llms-full.txt` are generated in `src/lib/llms.ts` from the same unit, location, facility, progress and FAQ data the pages render

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with design tokens in `src/styles/global.css`, vanilla TypeScript in `<script>` tags, inline SVG for the picker, plans, map and chart, `astro:assets` for AVIF and WebP, Bodoni Moda and Inter Tight from Fontsource, `localStorage` for the compare tray and interest form, `sessionStorage` for the booking.

## Photos

All photographs come from Pexels, downloaded with `scripts/fetch-pexels.mjs`; ids and pages are listed in `src/data/photo-credits.json`. The tower, interiors, pools, gym, lobby and construction photos illustrate the mood of the fictional project and do not show a real Arunika building.

## Commands

```sh
npm run dev -w sites/arunika-residences     # http://127.0.0.1:4410/weaveward-showcase/arunika-residences/
npm run build -w sites/arunika-residences
npm run check -w sites/arunika-residences
node scripts/qa.mjs arunika-residences
```
