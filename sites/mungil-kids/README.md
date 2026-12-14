# Mungil

A Weaveward concept site for Mungil, a fictional babywear and kidswear label from Kembangan, Jakarta Barat, making swaddles, sleepwear, kids' pajamas, rompers, jumpers and everyday toddler sets in soft cotton and bamboo, sized by age from newborn to 6 years. The audience is parents, grandparents and friends shopping for a new baby or a growing toddler. Every brand fact, person, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/mungil-kids/

## Pages

| Path | What it does |
|---|---|
| `/` | Script wordmark with the collection intro and plain facts, a four-panel full-bleed photo strip, four editorial collection stories (overview and feature copy beside photos, big serif product names, three pieces below each, a swipe rail on phones), category tiles, the three shopping helpers and the studio story |
| `/newborn/` | The 0 to 6 months line: two-photo hero, three reasons, filterable listing |
| `/shop/` | All 31 pieces with search, category, age size, availability, price, colour and fabric filters and eight sorts, all kept in the URL (`?size=3Y&color=Dusty%20blue&sort=price-asc`); active filter chips, counts, empty state, See more; the filter panel is a sidebar on laptops and a full-height sheet on the iPad and phones |
| `/category/<id>/` | Six categories (swaddles, sleepwear, pajamas, rompers, jumpers, toddler sets) with ages, price range and count in text, the same filters and links to the other categories |
| `/collaboration/<id>/` | Mungil x Kancil Biru (illustrated prints) and Mungil x Sore Rajut (knit capsule): partner story, how it was made, the pieces |
| `/products/<slug>/` | Gallery with thumbnails (swipe gallery with dots on phones), colour variants as photo tiles that switch the gallery, age size buttons with sold-out sizes, a Find my size dialog that selects the size, quantity, Add to bag and Buy now, delivery estimate by city, accordions (overview, features, material and care, size chart, exchanges), reviews with a rating breakdown, pairings and a sticky add-to-bag bar on phones |
| `/search/?q=` | Results with English and Indonesian synonyms (bedong, piyama, rajut), popular searches and category shortcuts; `noindex` |
| `/wishlist/` | Saved pieces with a size picker and Add on each, and a copy-the-list button for family; `noindex` |
| `/cart/` | Size edit, quantity steppers, remove with undo, gift boxes, gift wrap with a card, promo code `MUNGILPERTAMA` (10% off single pieces), free-shipping progress, sticky checkout bar on phones, and a designed empty state; `noindex` |
| `/checkout/` | Three steps: contact, address and courier priced by city (JNE REG and YES, J&T Express, SiCepat, AnterAja, GoSend and GrabExpress same day in Jakarta), payment (QRIS, BCA, Mandiri, BNI or BRI virtual account, GoPay, OVO, DANA or ShopeePay, card with Luhn and expiry checks, cash on delivery around Jakarta) with inline validation; `noindex` |
| `/checkout/payment/` | Simulated payment per method: QRIS with a generated code and countdown, a virtual account number with copy buttons and ATM, mobile and internet banking steps per bank, an e-wallet push or deeplink step, a card 3-D Secure code step; demo buttons for success and expiry, an expired state with a new code, and a switch to another method; `noindex` |
| `/checkout/confirmation/` | Order number, delivery, contact, courier and payment, the status timeline, items and a plain statement that nothing was ordered or paid; `noindex` |
| `/track/` | Lookup by order number and email, courier tracking number and a status timeline read from the last order in `localStorage`, with a demo button to advance it; `noindex` |
| `/size-finder/` | Age, height and weight to a Mungil size, with the reasoning, a size-up note, the highlighted chart and shop-by-size tiles |
| `/gift-box/` | Pick three giftable pieces with sizes, choose a rose paper wrap, dusty blue cloth wrap or pandan basket, write a card with a live preview, add the box to the bag with 10% off the pieces |
| `/newborn-checklist/` | Nineteen things to have ready, grouped by hospital bag, sleep, clothes and bath, with quantities, ticks saved on the device, progress, a due date planner, hide-done and print |
| `/help/` | Quick answers, the age size guide with a how-to-measure drawing, shipping rates by region and FAQ accordions |
| `/about/` | Studio story, numbers, how a piece is made, principles, collaborations and contact |

The header carries a centered navigation with Category and Collaboration dropdowns on laptops and a left drawer with expanding groups on the iPad and phones. The mini bag slides over from the right after every add, and the search overlay shows instant results (press `/` to open it).

## State

The bag (`mungil:bag:v1`) stores only SKU, size, variant and quantity for single pieces, plus gift boxes with their three pieces, wrap and card. Names, prices and thumbnails come from a catalogue JSON embedded on every page. The wishlist, the last order (`mungil:order:last`), the checkout contact, the chosen city, the size finder measurements, the gift box draft and the newborn checklist are persisted in `localStorage`; pages listen for `storage` events so other tabs stay in sync.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `ClothingStore` node (price range, payment methods, opening hours) and a `WebSite` node whose `SearchAction` points at `/search/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of the story pieces |
| Newborn, shop, category, collaboration | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` and `MerchantReturnPolicy`, `AggregateRating`, `Review` |
| Search | `SearchResultsPage`, `BreadcrumbList` |
| Size finder, wishlist, bag, payment, confirmation, tracking | `WebPage`, `BreadcrumbList` |
| Checkout | `CheckoutPage`, `BreadcrumbList` |
| Gift box, newborn checklist | `WebPage`, `BreadcrumbList`, `ItemList` |
| Help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| About | `AboutPage`, `BreadcrumbList` |

`/llms.txt` states the location, range, sizes, shipping rates, payment windows, exchange and return policy, promo code and gift box pricing, and links every category, collaboration, tool, help page and product. `/llms-full.txt` carries the home stories, every listing, every product with its features, care and reviews, the size chart, the gift box, the checklist and the FAQ as Markdown. Both are generated from the same data the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/store.ts`). `robots.txt` names the search and AI crawlers and disallows the bag, checkout, tracking, wishlist and search pages, which are also excluded from the sitemap.

## Design system

Defined in `src/styles/global.css`: milk ground `#FBF8F1`, soft ink `#2B3140`, dusty blue `#3C5A80` with a deep footer blue `#263A56`, and a butter yellow accent `#F3D98B`, all text pairs checked for AA contrast; a fluid `clamp()` type scale; a 4 px spacing scale; rounded 6, 12 and 20 px radii and pill buttons; motion between 150 and 380 ms with reveal-on-scroll disabled under `prefers-reduced-motion`. Fraunces on its soft axis sets the display type, Nunito the body and interface, and Dancing Script only the wordmark, all self-hosted through Fontsource. Icons are one rounded line set in `src/lib/icons.ts`; the how-to-measure drawing and the e-wallet phone are inline SVG, and the QRIS code is generated with `qrcode-generator`.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive AVIF and WebP, small vanilla TypeScript modules, `qrcode-generator`, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/mungil-kids     # http://127.0.0.1:4420/weaveward-showcase/mungil-kids/
npm run build -w sites/mungil-kids
npm run check -w sites/mungil-kids
node scripts/qa.mjs mungil-kids
```

## Photos

45 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show babies and toddlers in swaddles, sleepsuits, pajamas, rompers, jumpsuits and knit sets, garments on hangers and in flat lays, gift wraps and studio details. People in the photos are not associated with the fictional brand.
