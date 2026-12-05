# Nyala Electronics

A Weaveward concept site for Nyala, a fictional Jakarta retailer of consumer electronics: audio, wearables, smart home and accessories. It sells the house brand Nyala alongside two invented partner brands, Ombak Acoustics and Kilat Labs. Every brand, product, price, person and review is fictional, and no order, booking or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/nyala-electronics/

## Design

Dark tech: a near-black ground (`#0A0B0D`), graphite surfaces (`#14161A`), electric lime (`#C6FF3D`) for primary actions and deal prices, and cyan (`#3DDCFF`) for secondary accents and focus rings. Space Grotesk sets the display type, Inter the body and JetBrains Mono every price, spec and order number. The home page opens on a bento grid of product photography on dark, with glass panels, faint grid lines and a restrained lime glow on hover. Tokens (fluid type scale with `clamp()`, 4/8 px spacing, radii, elevation, motion between 150 and 400 ms) live in `src/styles/global.css`; icons are one inline SVG set in `src/lib/icons.ts`.

Each page is laid out for mobile (390 px: drawer navigation, filter sheet, sticky buy and checkout bars), iPad (820 px: two and three column grids, filters as a side sheet) and laptop (1440 px: sticky filter rail, sticky gallery and order summaries).

## Pages and features

| Path | What it does |
|---|---|
| `/` | Bento hero, featured launches, categories, a deals strip with real end times, compare and trade-in teasers, support promises in numbers, newsletter sign-up |
| `/shop/` and `/shop/<category>/` | 24 products (audio, wearables, smart-home, accessories) with filters for category, brand, price, rating, battery life, connectivity and colour, each with live counts; search, sort, grid or list view, removable filter chips, state kept in the URL |
| `/products/<slug>/` | Swipeable gallery, colour and storage chips that change price and stock, 0% instalment calculator (3, 6 or 12 months on the fictional Nyala Plus Card), delivery estimate by city and courier, highlights, spec sheet grouped by category with a spec search, in the box, reviews with a rating histogram, star and verified filters and sorting, questions and answers with an ask form, add to compare, sticky mobile buy bar |
| `/compare/` | Up to three products side by side, differences highlighted, an only-differences switch, collapsible spec groups, shareable `?ids=` links |
| `/deals/` | Live, upcoming and recently ended deals with start and end times in WIB and live countdowns; ended deals never show a deal price |
| `/trade-in/` | Estimator: device type, tier, age and condition give a credit range with a breakdown, a recycling case for devices that do not power on, and a saved reference |
| `/cart/`, `/checkout/`, `/checkout/confirmation/` | Bag with promo code `NYALA50`, checkout with validation, couriers JNE REG, SiCepat BEST, AnterAja and GoSend Instant (Jakarta only) with delivery dates, payment by QRIS, bank virtual account, card instalments or PayLater; the confirmation states plainly that nothing was ordered. These pages are `noindex` and left out of the sitemap |
| `/track/` | Order tracking with sample order numbers on the page, a status timeline in WIB, invalid-number and not-found states; orders placed through the demo checkout can be tracked too |
| `/support/` | Warranty registration form with validation, service centres by city, grouped FAQ |

The bag, compare list, placed demo orders, helpful votes and questions are kept in `localStorage`.

## Search and AI discovery

- `BaseLayout` renders `SeoHead` from `@showcase/seo` on every page: title, description, canonical, Open Graph, Twitter and robots tags. The public demo is `noindex` until `PUBLIC_DEMO_NOINDEX=false`
- JSON-LD is one `@graph` per page. The layout adds `ElectronicsStore` (address, hours, payment methods, return policy, regional service centres as `LocalBusiness`) and `WebSite` with a `SearchAction` into `/shop/?q=`
- Shop and category pages add `CollectionPage`, `BreadcrumbList` and an `ItemList` of products; product pages add `ItemPage` and `Product` with `Brand`, `Offer` (deal-aware price, return policy), `AggregateRating`, `Review` and `additionalProperty` key specs; deals add `CollectionPage` and `ItemList`; trade-in and track add `FAQPage`; support is a `ContactPage` with `FAQPage`; checkout is a `CheckoutPage`
- `robots.txt` names the search and AI crawlers and disallows `/cart/` and `/checkout/`; `sitemap-index.xml` comes from `@astrojs/sitemap`
- `llms.txt` summarises the store (address, hours, brands, warranty, returns, couriers and fees, payment, instalments, service centres) and links every category, product and service page; `llms-full.txt` carries the store facts, delivery and payment, deals, the full FAQ and every product with its specs as Markdown, generated from the same data files the pages use

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, small vanilla TypeScript modules, `localStorage`, `astro:assets` for responsive AVIF and WebP, `@astrojs/sitemap`, Fontsource (Space Grotesk, Inter, JetBrains Mono).

```sh
npm run dev -w sites/nyala-electronics     # http://127.0.0.1:4403/weaveward-showcase/nyala-electronics/
npm run build -w sites/nyala-electronics
npm run check -w sites/nyala-electronics
node scripts/qa.mjs nyala-electronics
```

## Data

- `src/data/products.ts`: categories and 24 products with variants, stock, specs, highlights and contents
- `src/data/reviews.ts`: written reviews and answered questions per product
- `src/data/deals.ts`: time-boxed deals with start and end times
- `src/data/site.ts`: store facts, policies, couriers, cities, payment methods and service centres
- `src/data/tradein.ts`, `src/data/faq.ts`, `src/data/orders.ts`: trade-in values, FAQ and sample tracking orders

## Photos

All photos come from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/`; ids and source pages are listed in `src/data/photo-credits.json`. The photographed devices stand in for the fictional catalogue; shots were chosen on dark or neutral backgrounds without visible logos.
