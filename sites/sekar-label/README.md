# Sekar Label

A Weaveward concept site for Sekar Label, a fictional printed-hijab label from Bandung. The studio draws its own seasonal motif collections and prints them on voal and satin squares (segi empat), pashmina, instant bergo and inner, with a girls' line called Sekar Kecil. It sells through three live drops a day and ships to resellers in Saudi Arabia and Qatar. Every brand fact, person, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/sekar-label/

## Pages

| Path | What it does |
|---|---|
| `/` | Centred script wordmark with the collection intro, a four-panel full-bleed photo strip with corner labels, plain-text shopping facts, editorial collection stories (huge Bodoni names, overview and feature copy beside photos, three product cards under each), a live drop band with a countdown to the next session, category tiles, the Sekar Kecil band, customer quotes and an export band |
| `/shop/` | All 29 products with filters for category, collection, finish, availability, price band, colour family and size, plus sort, all kept in the URL (`?category=voal&finish=Printed&sort=price-asc&q=melati`); active filter chips, live result count and empty state; a sidebar on laptops, a filter sheet on the iPad and a bottom sheet with a sticky filter bar on phones |
| `/category/<id>/` | Voal, satin, pashmina, bergo and inner listings with an editorial header and buying notes, using the same filters |
| `/sekar-kecil/` | The girls' line: facts, an age size table, a head-measurement size finder, the four products and a short FAQ |
| `/collections/` and `/collections/<slug>/` | The three 2026 motif collections (Kebun Teh, Melati Senja, Braga Tegel) as editorial stories, palettes and product grids |
| `/motif-stories/` and `/motif-stories/<slug>/` | One long-form motif story per collection: designer quote, the motifs drawn in SVG with their meaning, the process and the pieces printed with them |
| `/products/<slug>/` | Gallery with thumbnails, a swipe carousel on touch layouts and a zoom view; colourway tiles that switch the photo (printed pieces), size buttons with a size guide and finder (bergo and Sekar Kecil), stock per colour, quantity, delivery estimate by city, overview, features, care, size chart, motif strip, reviews with a rating breakdown, a cross-sell rail and a sticky add-to-bag bar on phones |
| `/search/` | Search results for `?q=` with the full filter set and suggestions |
| `/wishlist/` | Saved pieces with colour and size pickers, add to bag and remove with undo; `noindex` |
| `/cart/` | Bag with colour and size edits, quantity steppers, remove with undo, the live code `SEKARLIVE` (10% off), a gift box, free-shipping progress and a Just dropped rail; designed empty state; `noindex` |
| `/checkout/` | One page in three steps: contact, address and courier (JNE REG and YES, J&T Express, SiCepat, AnterAja, GoSend and GrabExpress same day in Bandung and Jakarta) with prices from one shipping module, and payment (QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card with Luhn and expiry checks, cash on delivery); inline validation and an error summary; `noindex` |
| `/checkout/payment/` | Per method: a generated QRIS code, a virtual account number with copy and ATM, mobile and internet banking steps, the e-wallet approval step or a 3-D Secure style code; a live countdown, an expired state and a clearly labelled demo button that marks the order paid; `noindex` |
| `/checkout/confirmation/` | Order number, status, delivery, payment, pieces, totals and the plain statement that nothing was ordered or paid; `noindex` |
| `/track/` | Order lookup and a status timeline from the last order in `localStorage`; `noindex` |
| `/live/` | The week's live drop schedule with a next-live countdown, day tabs on touch layouts, featured pieces per session, reminders with an `.ics` download, the hosts and how buying during a live works |
| `/collaboration/` | Three capsules (a Doha boutique, a Bandung sewing group and an illustrator drop coming in January) with a reminder form |
| `/wholesale/` | Export and reseller terms for Indonesia, Saudi Arabia and Qatar with a validated enquiry form |
| `/about/` | The Cihapit studio story, numbers, team, how a print is made and principles |
| `/help/` | Shipping rate table by zone and courier, returns and the unboxing-video claim policy, payment, the FAQ and the full size guide with finders |

The header has a display currency switch (IDR, SAR or QAR) for export buyers that converts every price on the page while checkout keeps charging rupiah, an instant search overlay (press `/`), a wishlist count and a bag drawer that opens after every add.

## State

The bag (`sekar:bag:v1`) stores only SKU, colour, size and quantity; names, prices and thumbnails come from a catalogue JSON embedded on every page, so prices never go stale. The wishlist (`sekar:wishlist:v1`), the display currency (`sekar:currency`), the checkout draft without card data (`sekar:checkout:v1`), live reminders and the last order (`sekar:order:last`, with its payment method, status and payment window) live in `localStorage` too. Pages listen for `storage` events, so a change in one tab updates the others.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `ClothingStore` business node (price range, payment methods, opening hours, areas served) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of the new collections |
| Shop, category, Sekar Kecil, collections, collaboration | `CollectionPage`, `BreadcrumbList`, `ItemList` (Sekar Kecil adds `FAQPage`) |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer`, `MerchantReturnPolicy`, `OfferShippingDetails`, `AggregateRating` and `Review` |
| Motif story | `WebPage`, `BreadcrumbList`, `Article` |
| Live | `WebPage`, `BreadcrumbList`, `ItemList` of `Event` nodes |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| About | `AboutPage`, `BreadcrumbList` |
| Help, wholesale | `WebPage`, `BreadcrumbList`, `FAQPage` |
| Bag, checkout, payment, confirmation, tracking, wishlist | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists the key facts (studio, prices, collections, live times and code, shipping, returns, payment, export) and links every category, collection, motif story, product and studio page; `/llms-full.txt` carries the full text of the home, shop, product, collection, motif story, live, Sekar Kecil, collaboration and help pages as Markdown. Both are generated from the same data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows the bag, checkout, tracking and wishlist.

## Design system

Defined in `src/styles/global.css`: warm paper `#F6F1E9`, ink `#1D1F1E`, deep teal `#1E4D4A` for actions and the footer, dusty rose `#C98B8B` as the accent with a darker `#8F4A50` for prices and small text, all pairs checked for AA contrast. Bodoni Moda (display, optical sizes), Pinyon Script (wordmark and script accents) and Figtree (UI and body) are self-hosted through Fontsource. A fluid `clamp()` type scale, a 4 px spacing scale, a CSS paper grain behind the editorial stories, small uppercase corner labels, motion between 160 and 420 ms that is switched off under `prefers-reduced-motion`, and one line icon set in `src/lib/icons.ts`.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive WebP, small vanilla TypeScript modules for interactivity, `qrcode-generator` for the QRIS code, `localStorage`, `@astrojs/sitemap`, Fontsource and `@showcase/seo`.

```
npm run dev -w sites/sekar-label     # http://127.0.0.1:4419/weaveward-showcase/sekar-label/
npm run build -w sites/sekar-label
npm run check -w sites/sekar-label
node scripts/qa.mjs sekar-label
```

## Photos

39 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show women and girls wearing printed and plain hijab, scarf close-ups, a live host at a ring light, a design studio and parcel packing. People in the photos are given fictional names and roles for this concept.
