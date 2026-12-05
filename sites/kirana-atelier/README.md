# Kirana Atelier

A Weaveward concept site for Kirana Atelier, a fictional Jakarta and Yogyakarta atelier making modern ready-to-wear in hand-drawn (tulis) and stamped (cap) batik, dyed with natural indigo and soga brown. The audience is urban professionals aged 25 to 45 shopping for office wear and occasions. Every brand fact, person, product, price and review is fictional, and no order is ever placed or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/kirana-atelier/

## Pages

| Path | What it does |
|---|---|
| `/` | Editorial split hero, facts row, new-season rail, category grid, the making (wax, dye, lorot), lookbook, journal and boutique teasers, validated newsletter signup |
| `/shop/` | 19 products with filters for category, motif, dye, size, colour and a dual price slider, all kept in URL query params (`?category=dresses&dye=Indigo&max=2000000&sort=newest&q=kawung`); sort, active filter chips, result count, empty state, hover second image and quick add with a size picker; filters are a sidebar on laptops, a side sheet on the iPad and a bottom sheet on phones |
| `/products/<slug>/` | Gallery with thumbnails, swipe carousel with dots on touch layouts and a zoom lightbox; motif variants (Parang kain, Telaga scarf), size selector, size guide dialog with a measurement table and a chest and waist to size helper, add to bag with feedback, delivery estimate by city with courier dates and the free-shipping threshold, motif story, details, materials and care accordion, reviews with a rating breakdown, complete-the-look picks and a sticky add-to-bag bar on mobile |
| `/cart/` | Quantity steppers, size edit, remove with undo, gift wrap with a card message, promo code `KIRANA10` (10% off), free-shipping progress, summary, loading skeleton and empty state; `noindex` |
| `/checkout/` | Single-page steps: contact, address and courier (JNE REG, JNE YES, SiCepat REG, GoSend Same Day for Jakarta only), payment (QRIS, BCA or Mandiri virtual account, card with Luhn and expiry checks, GoPay, OVO), inline validation and a saved draft; `noindex` |
| `/checkout/confirmation/` | Order number, delivery, address, payment, summary and the demo notice; `noindex` |
| `/lookbook/` | Tide and Bark, six looks in an asymmetric layout with shoppable hotspots |
| `/journal/` and `/journal/<slug>/` | Three long-form articles: caring for hand-drawn batik, reading a parang motif, natural indigo |
| `/about/` | Atelier story, numbers, four artisans and written principles |
| `/stores/` | Senopati, Jakarta and Prawirotaman, Yogyakarta, with live open status in WIB, hours, services and illustrated SVG maps |
| `/help/` | FAQ for shipping (with a courier rate table), 14-day returns, exchanges, care and sizing |

The mini bag slides over from the right after every add, and the header search overlay gives instant product results (press `/` to open it).

## State

The bag lives in `localStorage` (`kirana:bag:v1`) and stores only SKU, size, variant and quantity; names, prices and thumbnails come from a catalogue JSON embedded on every page, so prices can never go stale. The last order (`kirana:order:last`), the checkout draft and the chosen delivery city are persisted too. Pages listen for `storage` events, so a bag changed in one tab updates the others.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `ClothingStore` business node (with price range, payment methods and both boutiques as departments) and a `WebSite` node whose `SearchAction` points at `/shop/?q={search_term_string}`.

| Page | JSON-LD added by the page |
|---|---|
| Home | `WebPage`, `ItemList` of new arrivals |
| Shop | `CollectionPage`, `BreadcrumbList`, `ItemList` of all products |
| Product | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` (and `MerchantReturnPolicy`), `AggregateRating` and `Review` |
| Lookbook | `WebPage`, `BreadcrumbList`, `ItemList` |
| Journal | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Article | `WebPage`, `BreadcrumbList`, `Article` |
| About | `AboutPage`, `BreadcrumbList` |
| Boutiques | `WebPage`, `BreadcrumbList`, one `ClothingStore` per boutique with `GeoCoordinates` and `OpeningHoursSpecification` |
| Help | `WebPage`, `BreadcrumbList`, `FAQPage` |
| Bag, checkout, confirmation | `WebPage` or `CheckoutPage`, `BreadcrumbList`; `noindex` and excluded from the sitemap |

`/llms.txt` lists key facts (shipping, returns, payment, promo, hours and addresses) and links every product, category, article and atelier page; `/llms-full.txt` carries the full text of the home, shop, product, lookbook, journal, about, boutique and help pages as Markdown. Both are generated from the same data files the pages render (`src/data/*`, `src/lib/shipping.ts`, `src/lib/discovery.ts`). `robots.txt` names the search and AI crawlers and disallows `/cart/` and `/checkout/`.

## Design system

Defined in `src/styles/global.css`: ivory paper `#F5F0E6`, ink `#1C1A17`, natural indigo `#26345C` and soga brown `#8B5A3C`, all pairs checked for AA contrast; a fluid `clamp()` type scale from 12 to 128 px; a 4 px spacing scale; hairline rules; 2 and 4 px radii; three elevation levels; motion between 160 and 400 ms on ease-out curves, with reveal-on-scroll and all animation disabled under `prefers-reduced-motion`. Cormorant Garamond (display, tight tracking) and Manrope (UI and body) are self-hosted through Fontsource. The kawung and parang ornaments in `src/components/Ornament.astro` and the store maps in `src/components/StoreMap.astro` are original SVG drawings, and one line icon set lives in `src/lib/icons.ts`.

## Stack

Astro 7 (static output), TypeScript strict, hand-written CSS with custom properties, Astro Image for responsive WebP, small vanilla TypeScript modules for interactivity, `@astrojs/sitemap` and `@showcase/seo`.

```
npm run dev -w sites/kirana-atelier     # http://127.0.0.1:4401/weaveward-showcase/kirana-atelier/
npm run build -w sites/kirana-atelier
npm run check -w sites/kirana-atelier
node scripts/qa.mjs kirana-atelier
```

## Photos

42 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show Indonesian models in batik, batik cloth close-ups, batik making with canting and wax, indigo dyeing and atelier interiors. People in the photos are given fictional names and roles for this concept.
