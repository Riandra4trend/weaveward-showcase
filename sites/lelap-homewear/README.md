# Lelap

A Weaveward concept site for Lelap, a fictional Denpasar homewear label sewn in partner workshops in Solo. It sells rayon and cotton daster, pajama sets, nursing (busui) daster and pajamas with hidden zips, kulot and hot pants, at retail and at reseller and grosir tier prices, and ships across Indonesia, Malaysia and Singapore. Every brand fact, person, reseller, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/lelap-homewear/

## Pages

| Path | What it does |
|---|---|
| `/` | Split two-panel hero, horizontally scrolling category cards with label overlays, three campaign splits (best selling, busui, the capsule) each followed by a product row, the reseller tier band, the Last Chance countdown and shopping facts |
| `/shop/` | All 32 products with filters for category, product type (nursing zip, discounted), price band, colour, size and fabric kept in the URL (`?category=piyama&size=L&color=Lavender&fabric=Satin&price=100-170&type=nursing&sort=price-asc`), sort, active filter chips and an empty state; a sidebar on laptops and a filter sheet on the iPad and phones |
| `/category/<id>/` | Daster, pajama sets, nursing wear, kulot and hot pants, baby and matching sets, each with a fact panel and the same filters |
| `/best-selling/` | The sixteen best sellers ranked by pieces sold, top three called out |
| `/last-chance/` | Markdowns of 26% to 34% with a live countdown |
| `/collaboration/ibu-si-kecil/` | The mother-and-baby capsule designed with a fictional Gianyar midwife |
| `/products/<slug>/` | Gallery with thumbnails (swipe carousel with dots on phones), stock and category badges, tier price box, promo notice, colour swatches that switch the gallery, size buttons with sold-out sizes, size guide dialog with a calculator that selects the size, quantity stepper with the next-tier hint, Add to bag and Buy now, delivery quotes by city, collapsible description with the size chart, accordions, reviews with a star breakdown, related pieces and a sticky add-to-bag bar on phones |
| `/search/?q=` | Search across name, colour, fabric, size and category with every listing filter |
| `/wishlist/` | Pieces saved with the heart button, in saved order; `noindex` |
| `/cart/` | Tier meter (Eceran, Reseller from 6, Grosir from 24), quantity steppers, remove with undo, promo code `LELAP10` for retail bags, shipping estimate by city, free-shipping bar, empty state and a most-ordered rail; `noindex` |
| `/checkout/` | Contact, country and city, courier quotes priced by weight, payment method (QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card, COD for Indonesia) and inline validation; `noindex` |
| `/checkout/payment/` | QRIS with a generated QR code and countdown; virtual account number and amount with copy buttons and ATM, mobile and internet banking steps per bank; e-wallet open-app or push step; card form with Luhn, brand and expiry checks followed by a 3-D Secure style code; a labelled demo button that marks the order paid; an expired state with a new code and a method switcher; `noindex` |
| `/checkout/confirmation/` | Delivery, payment status, items, totals and the statement that nothing was ordered or paid; `noindex` |
| `/track/` | Delivery timeline for the last order (placed, paid, packed, handed to courier, on the way, delivered) with a waybill number and a lookup form; `noindex` |
| `/help/` | FAQ for payment, shipping, exchanges, sizing, nursing wear and resellers, the shipping rate table and every size chart with a calculator |
| `/about/` | The Denpasar story, numbers, the Solo workshops, principles and team |
| `/resellers/` | Reseller locator: independent resellers by country and region, filterable by city, country and COD |
| `/reseller-programme/` | Tier cards, a price-per-tier table, a margin calculator, the validated application form with a demo confirmation, and reseller FAQ |

The header carries a currency switch (IDR, MYR, SGD) that converts every displayed price from one rate table in `src/lib/pricing.ts`; checkout always charges rupiah. A floating WhatsApp button sits on every page.

## State

`localStorage` holds the bag (`lelap:bag:v1`, SKU, size, colour and quantity only), the wishlist (`lelap:wishlist:v1`), the display currency (`lelap:currency`), the last order (`lelap:order:last`) and the chosen delivery city. Names, prices and thumbnails come from a catalogue JSON embedded on every page. Every page listens for `storage` events, so changes in one tab show in the others.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `ClothingStore` node (price range, payment methods, areas served, hours) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of best sellers |
| Shop, category, best selling, last chance, capsule | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` (tier `UnitPriceSpecification` per quantity, `MerchantReturnPolicy`, `OfferShippingDetails`), `AggregateRating` and `Review` |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| Help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| About | `AboutPage`, `BreadcrumbList` |
| Reseller locator | `WebPage`, `BreadcrumbList`, `ItemList` of `LocalBusiness` resellers |
| Reseller programme | `WebPage`, `BreadcrumbList`, `FAQPage` |
| Wishlist, bag, checkout, payment, confirmation, tracking | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists key facts (tiers, shipping, payment, currencies, exchanges, contact) and links every category, collection, reseller and help page plus each product; `/llms-full.txt` carries the full text of the home, shop, product, collection, reseller, help and about pages as Markdown. Both are generated from the data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/pricing.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows the bag, checkout, wishlist and tracking pages.

## Design system

Tokens live in `src/styles/global.css`: plum `#5B4A8B`, deep plum `#3D3163`, lavender mist `#ECE6F6`, blush `#F6DFDA`, warm white `#FFFBF6`, ink `#2B2438` and a night plum footer `#251D38`, with text pairs checked for AA contrast. Fraunces with its soft axis is the display face and Nunito the body face, both self-hosted through Fontsource. Type is fluid with `clamp()`, radii are soft (8, 14 and 22 px), buttons are pill shaped and motion is disabled under `prefers-reduced-motion`. Icons are one inline SVG set in `src/lib/icons.ts`; the moon wordmark is an inline SVG.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive AVIF and WebP, small vanilla TypeScript modules, `qrcode-generator` for the QRIS code, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/lelap-homewear     # http://127.0.0.1:4418/weaveward-showcase/lelap-homewear/
npm run build -w sites/lelap-homewear
npm run check -w sites/lelap-homewear
node scripts/qa.mjs lelap-homewear
```

## Photos

44 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show women in pajama sets, daster, nursing wear and lounge sets, mothers with babies, a seamstress at work, fabric rolls and packing. People in the photos are not connected to the fictional brand.
