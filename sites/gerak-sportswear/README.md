# GERAK

A Weaveward concept site for GERAK, a fictional activewear and streetwear label from Tasikmalaya, West Java. It makes training pants, joggers, running shorts, track jackets, windbreakers, graphic tees and jerseys in its own cutting, sewing and print workshop, sells them online and supplies teams and resellers with wholesale packs. Every brand fact, person, team, event, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/gerak-sportswear/

## Pages

| Path | What it does |
|---|---|
| `/` | Edge-to-edge cobalt typographic hero with one pill call to action, shopping facts, new arrivals, a category index on cobalt, the best-selling Harian training pants and a run club and team order teaser |
| `/shop/` | All 32 styles with filters for category, product type (new, sale), availability, price band, colour and size, kept in the URL (`?category=joggers,jerseys&size=XL&color=Black&price=100-150&type=sale&stock=in&sort=price-asc&q=fleece`); sort, active chips, result count, empty state, View more paging, sale countdown and low stock badges; a sidebar on laptops, a side sheet on the iPad, Filter and Sort pills with a bottom sheet on phones |
| `/shop/<category>/` | Eight category pages (training pants, joggers, running shorts, track jackets, windbreakers, graphic tees, jerseys, accessories) with an answer-first intro and the same filters |
| `/new-arrivals/` | The November and December 2026 drops |
| `/products/<slug>/` | Gallery grid with close crops (a swipe carousel with a counter on touch layouts), colour variants that switch the gallery, sold-out sizes and the `?colour=` link, size chips with a "Please select a size" error, quantity information, a validated name and number print on the team jersey, quantity stepper, Add to bag and Buy it now, delivery estimate by city from the shared shipping module, accordions, reviews, wear-it-with picks and a sticky Add to bag bar on phones |
| `/search/?q=` | Client-side search over names, colours, fabrics and categories |
| `/wishlist/` | Saved pieces from the heart on every card; `noindex` |
| `/cart/` | Steppers capped by stock, remove with undo, printed names, promo code `GERAKPAGI` (10% off), free-shipping progress, empty state and a popular-now carousel; `noindex` |
| `/checkout/` | Three steps: contact, address and courier (JNE REG, J&T Express, SiCepat, AnterAja, JNE YES, and GoSend or GrabExpress Same Day for Jakarta only), then payment method (QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card with Luhn and expiry checks, COD with courier and limit rules); `noindex` |
| `/checkout/payment/` | The simulated payment: QRIS code generated with `qrcode-generator`, virtual account number with copy buttons and ATM, mobile and internet banking steps per bank, e-wallet push (OVO) or deeplink, card 3-D Secure one-time code; live countdown, expired state with a new payment, and a "Simulate successful payment (demo)" button; `noindex` |
| `/checkout/confirmation/` | Order number, next steps, delivery, payment, items and the statement that nothing was ordered or paid; `noindex` |
| `/track/` | Lookup by order number and phone or email, and a status timeline for the last order from payment to delivery; `noindex` |
| `/help/` | Key facts, FAQ for orders, shipping, returns, sizing and wholesale, the size guide with a measurement converter and the courier rate table by region |
| `/about/` | Workshop story, numbers, the three steps from roll to parcel and four promises |
| `/community/` | GERAK Run Club weekly sessions, upcoming events with places taken and sign-up, the photo wall and how team orders work |
| `/wholesale/` | Reseller, team and club tiers and the team order form: one roster row per player (name, unique number, top and bottom size), print options, a live size breakdown and estimate, an error summary and a demo confirmation; reseller packs take a quantity per size instead |

## State

`localStorage` keeps the bag (`gerak:bag:v1`, SKU, colour, size, quantity and print only; names, prices and thumbnails come from the catalogue JSON embedded on every page), the wishlist (`gerak:wish:v1`), the last order with its payment state (`gerak:order:last`), event sign-ups, the delivery city and the last team quote. Pages listen for `storage` events, so another tab or the capture setup updates them in place. `src/lib/demo.ts` exposes `gerakDemo.bag()`, `gerakDemo.wish()` and `gerakDemo.order(method, status, hoursAgo)`, which `showcase.json` uses to put pages into a filled or placed state.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `ClothingStore` business node (price range, payment methods, founding date) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of new arrivals |
| Shop, categories, new arrivals | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` and `MerchantReturnPolicy`, `AggregateRating`, `Review` |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| Help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| About | `AboutPage`, `BreadcrumbList` |
| Community | `WebPage`, `BreadcrumbList`, one `SportsEvent` per event with `Place` and `Offer` |
| Wholesale | `WebPage`, `BreadcrumbList`, an `Offer` with the minimum quantity |
| Bag, checkout, payment, confirmation, tracking, wishlist | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists the key facts (workshop address, catalogue and prices, shipping, returns, payment windows, COD, promo, wholesale tiers, service hours) and links every page and product with a one-line description. `/llms-full.txt` carries the home, shop, every product (with stock by colour and size and its reviews), community, wholesale, about and help pages (with the size chart and courier rates) as Markdown. Both come from the same data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows the bag, checkout, tracking and wishlist.

## Design system

`src/styles/global.css` holds the tokens: bone `#F2EFE6` ground, cobalt `#1F3FD1` display type and footer, near-black ink `#141414`, signal lime `#C6F03A` for sale badges and countdowns, with every text pair checked for AA contrast. Archivo, a variable font with a width axis, is set extended and black for the hero, headings and wordmark and condensed for navigation, labels and product names; Geist is the body face. Both are self-hosted through Fontsource. Fluid `clamp()` type, a 4 px spacing scale, 4 and 10 px radii and short ease-out motion, with reveal-on-scroll and all animation off under `prefers-reduced-motion`. Icons are one inline SVG line set in `src/lib/icons.ts`.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive AVIF and WebP, small vanilla TypeScript modules, `qrcode-generator` for the QRIS code, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/gerak-sportswear     # http://127.0.0.1:4416/weaveward-showcase/gerak-sportswear/
npm run build -w sites/gerak-sportswear
npm run check -w sites/gerak-sportswear
node scripts/qa.mjs gerak-sportswear
```

## Photos

44 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`: training pants, joggers and fleece sets on plain backgrounds, runners in shorts and jerseys, windbreakers and track jackets, graphic tees, caps, a gym sack, run club groups and football teams, and a sewing and screen printing workshop. Product pages add close crops of the same photo to show fabric and trims. People and teams in the photos are given fictional names for this concept.
