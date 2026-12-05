# Arang Dining Room

A Weaveward concept site for a fictional modern Indonesian charcoal-grill dining room on Jalan Senopati, Jakarta. Everything about the brand (people, dishes, prices, events, producers) is invented; no booking, enquiry or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/arang-dining/

## Pages

| Path | What it does |
|---|---|
| `/` | Cinematic grill hero with tonight's live table times, four signature plates, the grill story, menu teaser with dotted leaders, a quick table finder, events, private dining, hours and an illustrated map |
| `/menu/` | Tabs for Dinner, Tasting menu, Drinks and Desserts (arrow-key operable), dietary filters (vegetarian, spice level, no nuts, no seafood) with live counts and an empty state, a bottom sheet on phones, and a print layout that prints every tab |
| `/reserve/` | Party stepper, seating cards (dining room, counter by the grill, terrace, private room), a calendar and time slots computed from the rules, occasion, requests and validated contact details with an error summary |
| `/reserve/confirmation/` | Ticket-style summary, `.ics` download, the 15-minute hold and 24-hour cancellation policy, a cancel dialog and the demo notice. `noindex` and excluded from the sitemap |
| `/private-dining/` | Ruang Bara, minimum spends, three set menus, drinks packages and an enquiry form (date, guests, sitting, budget, menu preference) with a live estimate and success state |
| `/events/` and `/events/<slug>/` | Chef's Table Night, Arak Pairing Dinner and Sunday Grill Brunch, each with a programme, inclusions, a seats meter and a link into the booking flow in event mode |
| `/story/` | Chef, bar lead, six producers and a timeline |
| `/gallery/` | Filterable mosaic with a lightbox (focus trap, Escape, arrow keys, swipe) |
| `/visit/` | Hours with today marked, address, valet, parking, MRT, dress code, access and an FAQ accordion |
| `/gift-cards/` | Preset or custom amount, three card designs with a live preview, delivery date, payment method label and a confirmation code |

## Reservation rules

`src/lib/reservations.ts` holds every rule: closed Mondays; dinner seatings every 30 minutes from 17:30 to 21:30 (21:00 on Sunday); Sunday brunch 11:00 to 13:30; 60-day booking window; one hour notice for same-day tables; per-seating capacity and party limits; one private-room party per sitting. A deterministic simulated diary stands in for other guests, and reservations made in the browser are stored in `localStorage` (`arang.reservations.v1`), so they reduce capacity exactly like real bookings and can be cancelled from the confirmation page.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph`:

- Every page: `Restaurant` (servesCuisine, priceRange, acceptsReservations, openingHoursSpecification, hasMenu, geo, amenityFeature), `WebSite`, the page's `WebPage` subtype and, on inner pages, `BreadcrumbList`
- `/menu/`: `Menu` with nested `MenuSection` and `MenuItem` nodes carrying `Offer` prices in IDR and `suitableForDiet`
- `/events/` and event pages: `Event` with `Offer`, `Place` location and performer; the index adds an `ItemList`
- `/private-dining/`: `Service` with an `OfferCatalog` of set menus
- `/gallery/`: `ImageGallery` of `ImageObject`s
- `/story/`: `AboutPage` and `Person` nodes
- `/visit/`: `ContactPage` and `FAQPage`
- `/gift-cards/`: `Product` with an `AggregateOffer`

`/llms.txt` summarises address, hours, prices, booking and cancellation policy, private dining and payments, and links every page; `/llms-full.txt` carries the full menu, events, private dining, story, visit and FAQ text, generated from the same data files the pages render (`src/data/*.ts`). `robots.txt` names the search and AI crawlers, and the sitemap excludes the confirmation page through `PRIVATE_PAGES` in `astro.config.mjs`.

## Design

Charcoal `#121010`, ember `#E2683C`, brass `#C9A46A`, smoke greys and cream `#F2E9DC` text; Playfair Display for display and Jost for body, self-hosted through Fontsource. Tokens live in `src/styles/global.css`: a fluid `clamp()` type scale, a 4 px spacing scale, radii, elevation and 150 to 400 ms motion. A fixed SVG film grain sits over every page, gold hairline rules and dotted menu leaders carry the menu feel, and one inline stroke icon set lives in `src/lib/icons.ts`. Reveal animations and the hero zoom are skipped under `prefers-reduced-motion`.

## Stack

Astro 7 (static, directory output), TypeScript strict, hand-written CSS with custom properties, small vanilla TypeScript modules, `localStorage`, `@astrojs/sitemap`, Fontsource.

## Photos

37 photographs from [Pexels](https://www.pexels.com), downloaded with `scripts/fetch-pexels.mjs`; ids and source pages are listed in `src/data/photo-credits.json`. Astro's `<Image>` serves them as responsive WebP. The map on the home and visit pages is an inline SVG illustration.

## Commands

```sh
npm run dev -w sites/arang-dining      # http://127.0.0.1:4409/weaveward-showcase/arang-dining/
npm run check -w sites/arang-dining
npm run build -w sites/arang-dining
node scripts/qa.mjs arang-dining
```
