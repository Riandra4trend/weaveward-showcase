# Petik Fresh Market

A Weaveward showcase site for a fictional online grocery in Jabodetabek. Petik Fresh sells produce from Lembang, Malang and Dieng growers, plus meat, fish and seafood, eggs, dairy and soy, bakery, pantry staples and household items. Orders are packed at a dark store in Cilandak, Jakarta Selatan, and delivered in same-day 2-hour slots. Every brand fact, grower, price and person is fictional, and nothing is ever ordered, charged or delivered.

Live demo: https://riandra4trend.github.io/weaveward-showcase/petik-fresh/

## Pages

| Path | What it does |
|---|---|
| `/` | Hero with hanging produce tags, a rider chip and an area checker (five areas, covered or not, next free slot, fee and cut-off); nine aisle tiles with drawn icons; weekly promos with a copyable SEGAR15 code and a promo rail; this week's harvest next to the three grower regions; Buy again built from saved orders (falls back to the most ordered staples); how it works; recipe teasers |
| `/c/<category>/` | Nine aisles (vegetables, fruit, herbs and spices, meat and poultry, fish and seafood, eggs dairy and soy, bakery, pantry, household). Subcategory chips, filters for price band, organic, promo, origin and brand or grower, sort by popularity, price or unit price, removable filter chips, URL sync, a side panel on laptop and a sheet with focus trap on iPad and mobile, and an empty state |
| `/p/<slug>/` | 80 product pages: photo or drawn packshot, freshness, keeps, origin, price and unit price, 250 g, 500 g and 1 kg options for weighed produce with the note that weighed items are adjusted to the actual weight, substitution preference (allow similar, contact me, do not substitute), quantity, storage tips, nutrition per 100 g, recipes that use it, similar products and a sticky add bar on touch layouts |
| `/search/` | Instant, typo-tolerant search (also in the header as a combobox with keyboard navigation); matches English and Indonesian names, tags, brand and aisle by word, prefix, substring or edit distance; says when it is showing close matches |
| `/recipes/` and `/recipes/<slug>/` | Sayur asem, ayam bakar taliwang, gado-gado and nasi goreng kampung. Servings scaler (1 to 12) that rescales amounts and works out pack sizes or weight options, an ingredient checklist with live prices, and Add all ingredients to cart |
| `/delivery/` | Coverage map, area cards (fee, windows, cut-off, drive time, covered and uncovered districts), slot rules, the 24-hour freshness guarantee and delivery FAQ |
| `/faq/` | Accordions (buttons with `aria-expanded`) grouped by delivery, freshness, orders and payment, and contact |
| `/cart/` | Steppers, remove with undo, a substitution preference per line, progress to the Rp 75.000 minimum and Rp 250.000 free delivery, SEGAR15 (15 percent, capped at Rp 30.000), returnable crates or Rp 3.000 paper bags, area-based delivery fee, skeleton loading, empty state and a sticky checkout bar on mobile |
| `/checkout/` | Three days of 2-hour windows per area with full and past-cut-off windows disabled, address with covered districts only, notes for the driver, QRIS, bank virtual account, e-wallet or cash on delivery (disabled over Rp 500.000), inline errors and an error summary |
| `/checkout/confirmation/` | States plainly that nothing was ordered or paid, then shows a tracker driven by the clock (confirmed, packed, on the way, delivered) with a rider moving along a route map and a Play the journey control, sample payment details and the order summary |
| `/account/orders/` | Order history from `localStorage` with live status, thumbnails, Track and Reorder |

Cart, checkout, confirmation and account pages are `noindex`, disallowed in `robots.txt` and excluded from the sitemap through `PRIVATE_PAGES` in `astro.config.mjs`.

## How the flows work

- `src/lib/delivery.ts` holds the five areas (fee, lead time, window starts, districts and coverage) and computes slots: windows that start before the cut-off are closed, and bookings per window come from a seeded hash of area, date and hour, so every visitor sees the same full and nearly full windows
- `src/lib/pricing.ts` holds weight option prices, unit prices and cart totals (minimum, free delivery, promo, bag fee); the same functions feed pages, browser scripts and `llms.txt`
- `src/scripts/store.ts` keeps the cart, cart settings, delivery area and orders in `localStorage` and broadcasts change events, so the header, cards and pages stay in sync across tabs
- `src/lib/tracker.ts` derives order progress from the time: packing finishes 30 minutes before the window, the rider leaves at the window start and arrives about 40 minutes in
- `src/lib/search.ts` is a small fuzzy matcher (optimal string alignment distance with early exit); `/search-index.json` is the compact catalogue it loads on first focus

## Design system

- Colours: fresh green `#1F8A4C` for the mark, icons and large accents, green ink `#1A7A43` for buttons and text links at AA contrast, forest `#0D3A21` for the top bar and footer, tomato `#E5483D` with tomato ink `#C4352B` for promos and errors, sunny yellow `#FFC83D` for highlights, ink `#13201A` and warm grey `#F6F4F0` surfaces
- Type: Figtree Variable for everything, 800 to 900 for display; fluid scale with `clamp()` from 14 px labels to a 74 px hero
- Spacing on a 4 px base, radii from 6 to 32 px plus pills, three elevation levels, motion between 150 and 400 ms with ease-out and spring curves; `prefers-reduced-motion` stops animation and shows reveal content at once
- One inline SVG icon set (`src/lib/icons.ts`, 24 px grid, 1.8 px round strokes) including the nine aisle icons
- Products without a photo get a drawn packshot (`src/lib/art.ts`): 18 shapes (leafy bunch, bottle, jar, sack, tray, pouch, loaf and more) on one stage with the same ground shadow, so photos and drawings sit together in one grid

## Search and AI discovery

- `BaseLayout` renders `SeoHead` from `@showcase/seo`: unique title, description, canonical, Open Graph, Twitter and robots tags, and one JSON-LD `@graph` per page
- Every page carries `GroceryStore` (address, geo, `areaServed` with the five areas, `openingHoursSpecification`, price range, payment accepted) and `WebSite` with a `SearchAction` that targets `/search/?q=`
- Page entities: `ItemList` (home, aisles, recipes, similar products), `CollectionPage` (aisles, recipes), `ItemPage` with `Product`, `Brand`, `Offer` and `UnitPriceSpecification` (per kg, per 100 g or per litre through `referenceQuantity`, plus one specification per weight option with `eligibleQuantity`), `PropertyValue` for origin, keeps and storage, `Recipe` with ingredients, `HowToStep` instructions, prep, cook and total time, yield and `NutritionInformation`, `DeliveryChargeSpecification` per area on the delivery page, `FAQPage` (FAQ and delivery), `SearchResultsPage`, `CheckoutPage` and `BreadcrumbList` on every inner page
- `robots.txt` names search and AI crawlers and disallows cart, checkout and account; `sitemap-index.xml` leaves out private pages; `llms.txt` states areas, fees, windows, cut-offs, minimum order, promo, payment, freshness, weighed-item and substitution policies and links every aisle, recipe and key page; `llms-full.txt` carries the full catalogue with prices and unit prices, every recipe and the FAQ as Markdown, generated from the same data files the pages use

## Stack

Astro 7 (static, directory output), TypeScript strict, hand-written CSS with custom properties, vanilla TypeScript modules, `localStorage`, `astro:assets` for AVIF and WebP, `@astrojs/sitemap`, Fontsource for Figtree.

## Data

- `src/data/products.ts` (80 products with pack sizes, origins, storage and nutrition), `categories.ts`, `recipes.ts`, `content.ts` (FAQ and slot rules), `site.ts` (brand facts and policies)

## Photos

43 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`: Indonesian produce (kangkung, chillies, shallots, tempe, tofu, salak, mangosteen, rambutan), vegetables and fruit, meat and fish, eggs, milk, bread, rice, groceries in paper bags, a delivery rider and the four recipe dishes. The long tail of packed products uses the drawn packshots.

## Commands

```sh
npm run dev -w sites/petik-fresh     # http://127.0.0.1:4405/weaveward-showcase/petik-fresh/
npm run check -w sites/petik-fresh
npm run build -w sites/petik-fresh
node scripts/qa.mjs petik-fresh
```
