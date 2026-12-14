# Rayana

A fictional Bekasi womenswear label that cuts and sews rayon sets (setelan), kulot, hommy pants, one-sets, blouses and tunics in its own workshop, for everyday and office wear. The site is a complete storefront: browse and filter 31 styles, shop the Last Chance To Buy sale and two collaboration capsules, find a size, save pieces, check out with Indonesian couriers and pay through a simulated QRIS, virtual account, e-wallet, card or COD flow, then track the order.

Every brand, person, product, price, store and review here is fictional. Nothing is ordered, charged or shipped.

## Pages

| Path | What it does |
|---|---|
| `/` | Split hero (model photo plus the campaign panel with offer, dates and countdown), scrolling category cards with label overlays, two collaboration capsules with product rows, best-selling rail, workshop, store open status and service promises |
| `/shop/` | Available Items: every piece with a filter sidebar (search, category, product type, availability, price band, colour family, size), sort, active chips and load more; filters and sort live in the URL; a bottom sheet on phones and iPads |
| `/category/<id>/` (6) | Rayon sets, kulot, hommy pants, one-sets, blouses and tunics, each with its own intro, price range and the same filters |
| `/best-selling/` | Ranked by units sold with rank badges and sold counts |
| `/sale/` | Last Chance To Buy, 12 to 14 December 2026, with a live countdown and a discount badge and timer on every card |
| `/collaboration/<slug>/` (2) | Capsule pages for Rayana x Lintang Ayu (Kebun Belakang prints) and Rayana x Studio Nara (Office Without Stiffness) |
| `/products/<slug>/` (31) | Gallery with thumbnails, swipe and dots on phones, stock and category chips, voucher banner, colour and size pickers, size guide dialog with size finder, quantity, Add to bag and Buy now, delivery estimate by city, collapsible description, reviews, recommendations and a sticky Add to bag bar on phones |
| `/search/?q=` | Search results with suggested searches and the full filter set |
| `/wishlist/` | Saved pieces with a size picker to move them to the bag |
| `/cart/` | Bag with steppers, remove with undo, the `RAYANA10` voucher, free-shipping progress, an empty state and a sticky checkout bar on phones |
| `/checkout/` | Contact, address, couriers priced by city, payment method choice, inline validation with a linked error summary |
| `/checkout/payment/` | Payment by method: QRIS code with amount and 15-minute countdown; BCA, Mandiri, BNI or BRI virtual account with copy buttons and ATM, mobile and internet banking steps; GoPay, DANA and ShopeePay deeplink or OVO push request; card 3-D Secure one-time code (demo code `123456`); expired state with retry or change method; a clearly labelled "Simulate successful payment (demo)" button |
| `/checkout/confirmation/` | Payment received, cash on delivery, waiting or expired states with order details and the notice that nothing was ordered or paid |
| `/track/` | Lookup by order number and email or WhatsApp number, and a status timeline for the last order from `localStorage` |
| `/stores/` | Store locator for Bekasi, Jakarta (Tebet) and Bandung with live open status in Jakarta time, hours, services, directions, a city filter and an illustrated map |
| `/help/` | FAQ in six groups, size guide with size finder and garment charts, courier rates by zone |
| `/about/` | Workshop story, numbers, the four making steps, principles and team |

## Features

- One catalogue (`src/data/products.ts`) feeds the pages, the client catalogue embedded on every page, JSON-LD and `llms.txt`, so a price is the same everywhere
- Bag, wishlist and the last order live in `localStorage` (`src/lib/store.ts`); bag lines hold only SKU, size, colour and quantity
- One shipping module (`src/lib/shipping.ts`) prices JNE REG and YES, J&T Express, SiCepat, AnterAja, and GoSend or GrabExpress same day for Jakarta and Bekasi, by destination zone, with free standard shipping from Rp 250.000
- Payment rules (`src/lib/payment.ts`): time limits per method, VA numbers, bank instructions, Luhn and expiry checks, COD only with J&T or SiCepat up to Rp 1.000.000
- The tracking timeline (`src/lib/tracking.ts`) is worked out from payment time, the dispatch cut-off and the courier's delivery days
- Dialogs use `<dialog>` (focus trapped, Escape closes, focus returns), accordions use `button` with `aria-expanded`, reveal-on-scroll content is visible at once with reduced motion

## Search and AI discovery

- Every page uses `BaseLayout`, which renders `SeoHead` (title, description, canonical, Open Graph, robots) and one JSON-LD `@graph` with the `ClothingStore` and `WebSite` (with `SearchAction`) nodes
- Page nodes: `CollectionPage` with `ItemList` on listings, `ItemPage` with `Product`, `Offer`, `AggregateRating`, `Review` and `MerchantReturnPolicy` on product pages, `SearchResultsPage`, `CheckoutPage`, `AboutPage`, `FAQPage` on help, a `ClothingStore` node per store with `OpeningHoursSpecification`, and `BreadcrumbList` on every inner page
- Bag, checkout, payment, confirmation and wishlist pages are `noindex` and left out of the sitemap
- `robots.txt` names the search and AI crawlers; `llms.txt` lists key facts (prices, shipping, returns, payment, store hours) and every important page; `llms-full.txt` carries the catalogue, collaborations, stores, about and FAQ text, generated from the same data (`src/lib/discovery.ts`)

## Stack

Astro 7 (static), TypeScript, hand-written CSS with custom properties, Astro Image (AVIF and WebP), `qrcode-generator` for the QRIS code, vanilla TypeScript in page scripts, `localStorage`, `@astrojs/sitemap`, Fraunces and Source Sans 3 from Fontsource.

## Photos

All 43 photos come from Pexels, downloaded with `scripts/fetch-pexels.mjs`; ids and pages are listed in `src/data/photo-credits.json`. The store map and icons are inline SVG.

## Commands

```powershell
npm run dev -w sites/rayana-studio      # http://127.0.0.1:4417/weaveward-showcase/rayana-studio/
npm run check -w sites/rayana-studio
npm run build -w sites/rayana-studio
node scripts/qa.mjs rayana-studio
```
