# Busana Raya

A Weaveward concept site for Busana Raya, a fictional modest-fashion marketplace headquartered in Masaran, Sragen, Central Java. Eight independent seller shops (hijab workshops in Sragen, a gamis boutique in Solo, an outfit label in Bandung, an instant hijab studio in Yogyakarta, a mukena embroidery house in Tasikmalaya, a koko workshop in Pekalongan and a children's shop in Klaten) sell hijab, gamis, tunik, rok, outfit sets, mukena and koko in one bag. Every product has a retail price and grosir tiers by quantity. The audience is everyday shoppers, families buying for Lebaran and small resellers buying by the lusin or kodi. Every brand fact, seller, person, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/busana-raya/

## Pages

| Path | What it does |
|---|---|
| `/` | Promo bar with three rotating benefits, header with wordmark, wide search, account, wishlist and bag, department tabs; stacked rounded blocks: hero, new arrivals strip and rail, coloured category tiles with serif labels, member voucher block, Raya Rapi offcuts block, top seller tiles, best sellers, benefit strip, Raya Journal banner and a long SEO text block before a multi-column footer |
| `/shop/` | 34 products with a left filter rail (category, type, seller, size, colour family, price band, kodi tier), sort (popular, newest, price, rating, lowest grosir price), result count, active filter chips and an empty state; every filter lives in the URL (`?cat=hijab&seller=kerudung-sae&color=hijau&price=u50&kodi=1&sort=price-asc`); on iPad and phones the same form moves into a full-height sheet with a live "Show N results" button |
| `/category/<id>/` | Eight departments (hijab, gamis, tunik, rok, outfit sets, mukena, koko, anak) with a tinted header, type shortcuts and the filterable grid |
| `/products/<slug>/` | Gallery with thumbnails and a close-up, swipe track with dots on phones; seller link and badge, retail and grosir tier table that highlights the active tier, colour swatches (colours with their own photo switch the gallery, see the Sekar mukena), sizes with sold-out states, size guide dialog with a bust and hip size finder that can select the size, quantity stepper with a live unit and total price and an "add N more" hint, delivery estimate by city with four couriers, returns and COD notes, seller box, accordions, reviews with a rating breakdown and grosir buyer tags, more from the seller and similar pieces; a sticky total and Add to bag bar on phones |
| `/search/?q=` | Results for any word in a product, colour, type, seller or city, matching sellers, popular searches and the same filters and sort, with facet counts narrowed to the matching pieces |
| `/wishlist/` | Saved pieces in saved order with clear all and an empty state; `noindex` |
| `/cart/` | Items grouped by seller; quantity steppers reprice every line as the product total crosses 6, 12 or 20 pieces (colours and sizes mixed), with "add N more" buttons; remove with undo; voucher field plus a list of RAYABARU (members only), ONGKIRHEMAT and GROSIR25 with spend rules; grosir savings and parcel weight; empty state with best sellers; sticky total on phones; `noindex` |
| `/checkout/` | One page in three steps: contact, address with courier prices by weight and arrival dates by city (JNE REG, JNE YES, J&T Express, SiCepat REG, AnterAja, GoSend Same Day for Jakarta only), payment by QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card with Luhn and expiry checks, or COD on Java up to Rp 1.000.000 with a COD courier; inline validation; `noindex` |
| `/checkout/payment/` | One page per method from the stored order: QRIS with a generated QR code, VA number with copy and ATM, mobile and internet banking steps per bank in accordions, an e-wallet push request, a 3-D Secure style one-time code step for cards; live countdown, expired state with a method switch and a demo-labelled simulate payment button; `noindex` |
| `/checkout/confirmation/` | Order number, payment, delivery, items with grosir prices, next steps and the statement that nothing was ordered or paid; `noindex` |
| `/track/` | Reads the last order from `localStorage`; order number and email lookup, courier, tracking number, progress bar and an eight-step timeline from payment to delivery, scheduled within Gudang Raya hours (Monday to Saturday from 08.00, 15.00 cut-off, courier collection at 17.00, same day for GoSend only when paid before 12.00) |
| `/sellers/` and `/sellers/<slug>/` | Seller directory with ratings, followers, product counts and specialties; each shop page has a banner, stats, the story, shop facts and its own filterable grid |
| `/grosir/` | How the 6, lusin and kodi tiers work, a grosir calculator, the full price list by category and grosir FAQs |
| `/member/` | Raya Member levels and a sign-up form with inline validation (name, email, Indonesian mobile number, password strength, optional birthday with an age check, interests, consent); success shows the welcome voucher and greets the member in the header |
| `/help/` | FAQ for ordering, shipping, payment, returns and sellers, a courier rate table per zone, the size guide with the size finder and contact details |
| `/about/` | The story from Masaran, numbers, how an order travels and four principles |
| `/journal/` and `/journal/<slug>/` | Raya Journal with three guides: one pashmina five ways, your first kodi, choosing a mukena |

The bag drawer slides in after every add and shows the grosir progress for that product.

## State

All state is in `localStorage`: the bag (`busana:bag:v1`, only SKU, colour, size, quantity and voucher code), the wishlist (`busana:wishlist:v1`), the member profile (`busana:member:v1`) and the last order (`busana:order:last`). Names, prices, grosir tiers, weights and thumbnails come from a catalogue JSON embedded on every page (`#br-catalog`), so prices never go stale. Pages listen for `storage` events, so a change in one tab updates the others. Grosir pricing (`unitPrice` in `src/lib/store.ts`) uses the total quantity of one product across its colour and size lines.

Shipping comes from one module, `src/lib/shipping.ts`: five zones from Sragen, per-kilogram rates per courier, billable weight (items plus 10% packaging, rounded up), the warehouse start time (`dispatchStart`: Monday to Saturday from 08.00 with a 15.00 cut-off), Sunday-aware arrival windows and the Jakarta-only same-day service with its 12.00 cut-off (`sameDayStart`). The product page, bag, checkout, help page, tracking and `llms.txt` all read it.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `OnlineStore` business node (payment methods, a `MerchantReturnPolicy` and every seller as a member `Organization`) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of new arrivals |
| Shop, category | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` (seller `Organization`, retail and grosir `UnitPriceSpecification` with `eligibleQuantity`, `MerchantReturnPolicy`, `OfferShippingDetails`), `AggregateRating`, `Review` |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| Seller directory | `CollectionPage`, `BreadcrumbList`, `ItemList`, one `Organization` per seller |
| Seller shop | `CollectionPage`, `BreadcrumbList`, `Organization` with `AggregateRating`, `ItemList` |
| Grosir, help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| About | `AboutPage`, `BreadcrumbList` |
| Journal, article | `CollectionPage` with `ItemList`; `WebPage` with `Article` |
| Member, tracking | `WebPage`, `BreadcrumbList` |
| Wishlist, bag, checkout, payment, confirmation | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists the key facts (sellers, catalogue, grosir rules, vouchers, shipping, payment, returns, contact) and links every category, seller, product and help page with a one-line description; `/llms-full.txt` carries the home, shop, every product, seller directory, grosir list, help with size charts and the journal as Markdown. Both are generated from the same data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows `/cart/`, `/checkout/` and `/wishlist/`.

## Design system

Tokens live in `src/styles/global.css`: emerald `#0e6b50` and emerald ink `#083d2e`, saffron `#f2a516`, plum `#6b2d5c`, soft emerald, saffron, plum, rose, sky, sage, sand and lilac tints for blocks and departments, and a sale red `#b02a37`. Fraunces (variable, with the soft axis turned up) sets block headlines, page titles and the wordmark; Figtree sets the interface and body, both self-hosted with Fontsource. Blocks use 14 to 22 px radii; type scales with `clamp()`. The eight-point star mark is an original SVG (`src/components/Mark.astro`, `public/favicon.svg`), and one stroke icon set lives in `src/lib/icons.ts`. Each layout has its own composition: the laptop gets the filter rail, sticky gallery and side summaries; the iPad gets three-column grids, filter and size sheets and stacked summaries; phones get a bottom tab bar, horizontally scrolling department pills, a rotating promo bar, a full-bleed hero, swipe galleries and sticky Add to bag, bag and checkout bars. Reveal on scroll is skipped when reduced motion is requested.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive AVIF and WebP, small vanilla TypeScript modules, `qrcode-generator` for the QRIS code, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/busana-raya     # http://127.0.0.1:4424/weaveward-showcase/busana-raya/
npm run build -w sites/busana-raya
npm run check -w sites/busana-raya
node scripts/qa.mjs busana-raya
```

## Photos

45 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show women in hijab, pashmina, gamis, tunik, skirts and mukena, men and boys in koko, a girl in an instant hijab, and boutique, fabric and tailor scenes used for the seller shops. People in the photos are not the fictional sellers or customers named on the site.
