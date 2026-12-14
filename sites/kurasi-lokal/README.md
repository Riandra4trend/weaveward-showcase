# Kurasi

A Weaveward concept site for Kurasi, a fictional Jakarta marketplace for premium Indonesian accessory labels. Nine independent workshops (leather bags from Garut and Surabaya, vegan leather bags from Yogyakarta, sandal heels and wedges from Bogor, men's sandals from Surakarta, embroidered mukena from Tasikmalaya, silk squares and voile pashmina from Bandung, and children's shoes and hijab from Malang) sell women's bags, sandals, heels and wedges, mukena and scarves in one bag. Some pieces are made to order in batches and sold as pre-orders with an estimated ship date, some open to members first, and every order earns Kurasi Points cashback at the shopper's member tier. Every brand fact, label, person, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/kurasi-lokal/

## Pages

| Path | What it does |
|---|---|
| `/` | Brass promo bar, navy header with wordmark, department tabs (Women, Men, Kids, Brands), search, wishlist, bag, Sign in and a Register button, and a category bar; a three-slide hero carousel with dots and arrows, Shop by category cards, a live-prices rail on a tinted band, product rails for year-end deals, new arrivals, pre-order and members-first drops (each with a serif title, subtitle and a centred button), a label spotlight, the trend report row, four reasons to shop with Kurasi, member reviews, a points band, the newsletter band and a multi-column footer with payment and shipping lists and an SEO paragraph |
| `/shop/` | All 38 pieces with filters for department, category, label, type, price band and availability (ready stock, pre-order, on sale), six sorts, a result count, active filter chips and an empty state; every filter lives in the URL (`?dept=men&category=bags&brand=saka&price=300-500&avail=preorder&sort=price-asc`); the "All filters" sheet holds the full set on every layout and is the filter UI on iPad and phones |
| `/category/<id>/` | Five categories (bags, sandals, heels and wedges, mukena, scarves and hijab) with a header, type shortcuts and the filterable grid |
| `/collections/<slug>/` | Pre-order (with every batch and estimated ship date), new arrivals, year-end sale and Kurasi Live (session prices from the Thursday studio show) |
| `/products/<slug>/` | Gallery with thumbnails and zoom, swipe track on phones; label link, price with strike price and discount chip, colour choice (colours with their own photo switch the gallery, see the Gendang barrel bag), EU sizes with sold-out states and low-stock notes, size guide dialog with a foot-length finder, quantity, pre-order batch and ship date, members-first gate with the date the drop opens to everyone, delivery estimate by city, points earned, accordions, reviews, more from the label and related pieces; a sticky Add to bag bar on phones |
| `/search/?q=` | Results for any word in a product, type, colour or label, matching labels and the same filters and sort |
| `/wishlist/` | Saved pieces with a count, suggestions and an empty state; `noindex` |
| `/cart/` | Items grouped by label with quantity steppers, move to wishlist, remove with undo, a free shipping progress bar, the KURASI12 promo code with its minimum and cap, points to earn at the current tier, the pre-order ship note, an empty state with the most loved pieces and a sticky total on phones; `noindex` |
| `/checkout/` | One page in three steps: contact, address with courier prices and arrival dates by city (JNE REG, JNE YES, J&T Express, SiCepat, AnterAja, GoSend and GrabExpress same day for Jakarta), Kurasi Points redemption for signed-in members, payment by QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card with Luhn and expiry checks, or COD with a COD courier for ready-stock orders up to Rp 1.500.000; inline validation; `noindex` |
| `/checkout/payment/` | One page per method from the stored order: QRIS with a generated QR code, VA number with copy and ATM, mobile and internet banking steps per bank in accordions, an e-wallet push request with an open-app step, a 3-D Secure style one-time code step for cards; live countdown, expired state with a new code, a method switch and a demo-labelled simulate payment button; `noindex` |
| `/checkout/confirmation/` | Order number, payment, courier, arrival or pre-order window, points on the way and the statement that nothing was ordered or paid; `noindex` |
| `/orders/track/` | Reads the last order from `localStorage`; order number and email lookup, courier, tracking number and a six-step timeline from order to delivery; `noindex` |
| `/brands/` and `/brands/<slug>/` | Brand directory with an A to Z index and a search by name, city or craft; each label page has a banner, city, founding year and craft, an expandable story, workshop facts and its own filterable grid |
| `/journal/` and `/journal/<slug>/` | The Kurasi Edit: the 2027 structured tote trend report, a heel height guide, a mukena fabric guide and how Kurasi chooses a label |
| `/membership/` | Kurasi Points and the Sahabat, Kerabat and Kurator tiers by 12-month spend, a points calculator and points FAQs |
| `/account/` | Sign in and register tabs with inline validation; a signed-in member sees a points card, progress to the next tier, perks and the latest order; `noindex` |
| `/help/` | FAQ for orders and payment, shipping, pre-orders, returns and points, size guides with finders for women's shoes, men's sandals, children's shoes, mukena and children's hijab, courier rates by region and contact details |
| `/about/` | The Kurasi story, five checks before a label goes live, the nine labels and their cities, and the team |

## State

All state is in `localStorage`: the bag (`kurasi:bag:v1`, only SKU, colour, size, quantity and promo code), the wishlist (`kurasi:wishlist:v1`), the demo member (`kurasi:member:v1`, with tier, points and 12-month spend) and the last order (`kurasi:order:last`). Names, prices, thumbnails, pre-order windows and early access dates come from a catalogue JSON embedded on every page (`#kurasi-catalog`), so prices never go stale. Pages listen for `storage` events, so a change in one tab updates the others.

Points live in `src/lib/store.ts` and `src/data/site.ts`: 1% back as Sahabat, 2% as Kerabat from Rp 3.000.000 a year and 3% as Kurator from Rp 8.000.000, 10.000 welcome points on registration, and points can pay for up to half of a later order. Shipping comes from one module, `src/lib/shipping.ts`: five zones from Jakarta, rates per courier, free standard shipping above Rp 350.000 (always free for Kerabat and Kurator), arrival windows that skip Sundays and the Jakarta-only same-day services. The product page, bag, checkout, help page, tracking and `llms.txt` all read it.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `OnlineStore` business node (address, payment methods and every label as a `Brand`) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of the twelve most loved pieces |
| Shop, category, collections | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Brand`, `Offer` (with `MerchantReturnPolicy`), `AggregateRating`, `Review` |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| Brand directory, brand page | `CollectionPage`, `BreadcrumbList`, `ItemList`, `Brand` |
| Journal, article | `CollectionPage` with `ItemList`; `WebPage` with `Article`, its author and the `Product` pieces it mentions |
| Membership, help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| About | `AboutPage`, `BreadcrumbList` |
| Wishlist, bag, checkout, payment, confirmation, tracking, account | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists the key facts (labels, catalogue, pre-orders, points and tiers, shipping, payment, returns, contact) and links every category, collection, label, product, journal and help page with a one-line description; `/llms-full.txt` carries the home, shop with its filter parameters, every label, every product with materials, care and pre-order dates, the membership tiers, the journal and help with size charts as Markdown. Both are generated from the same data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows `/cart/`, `/checkout/`, `/account/`, `/orders/` and `/wishlist/`.

## Design system

Tokens live in `src/styles/global.css`: navy `#1b2b4b` and navy deep `#12203a` for the header, buttons and footer, brass `#b08a4f` for the promo bar and accent buttons, brass text `#7a5c2c` and brass light `#d9bc87` for brass type on light and navy grounds, brass pale `#f1e6d0` for points panels, an ivory `#f7f3ea` ground, ink `#161a22` text and a sale red `#a3302a`. Bodoni Moda sets the wordmark, page titles and rail titles; Jost sets the interface and body, both self-hosted with Fontsource. Each label has its own wordmark tile (`src/components/BrandMark.astro`), and one stroke icon set lives in `src/lib/icons.ts`. Each layout has its own composition: the laptop gets six-card rails with arrows, a sticky gallery and side summaries; the iPad gets swipeable rails, two-column product pages and filters in a sheet; the phone gets a bottom tab bar, a menu drawer, two-up rails, a sticky Add to bag bar and sticky totals.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive AVIF and WebP, small vanilla TypeScript modules, `qrcode-generator` for the QRIS code, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/kurasi-lokal     # http://127.0.0.1:4425/weaveward-showcase/kurasi-lokal/
npm run build -w sites/kurasi-lokal
npm run check -w sites/kurasi-lokal
node scripts/qa.mjs kurasi-lokal
```

## Photos

45 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show leather and canvas totes, shoulder, crossbody and top-handle bags, sandals, slides, heels and wedges, men's sandals and a messenger bag, children's shoes and hijab, mukena, silk squares and pashmina. People in the photos are not the fictional label owners or customers named on the site.
