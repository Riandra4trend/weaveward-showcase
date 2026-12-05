# Seri Skin

A concept e-commerce site for Seri Skin, a fictional Indonesian clean skincare brand that formulates for tropical heat and humidity with botanicals grown across Indonesia (centella from Probolinggo, rice water from Karawang, turmeric from Wonogiri, tamanu from Cilacap). Part of the Weaveward Showcase; every brand fact, price, person and review is fictional and no order is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/seri-skin/

## Pages

| Path | What it does |
|---|---|
| `/` | Arched hero with a Jakarta humidity card, shop by concern, best sellers, skin quiz pitch, ingredient spotlight, routine bundles, journal teaser, newsletter with validation |
| `/shop/` | 17 products; filters for concern, skin type, category and key ingredient, search, sort, removable chips, URL state (`?concern=acne&q=spf`), filter sheet on mobile and iPad |
| `/products/<slug>/` | Gallery with thumbnails, size options, quantity, key ingredients and what they do, AM or PM steps, skin type fit, texture, fragrance and finish, INCI accordion, a clearly labelled sample BPOM line, reviews filterable by skin type and age range, pairs well with, sticky add to bag bar on mobile |
| `/skin-quiz/` | Five questions (skin type, concerns, sensitivity, sun and humidity exposure, minutes per routine) with progress, back and next, then an ordered AM and PM routine and "Add the routine to bag" |
| `/ingredients/` | A to Z glossary of 24 ingredients with live search, a grown-in-Indonesia filter, letter jump links and the products that contain each ingredient |
| `/routines/` | Five bundles with steps, savings of 15 to 18% and a comparison table |
| `/journal/` and `/journal/<slug>/` | Three articles: sunscreen in humid weather, building a simple routine, patch testing |
| `/faq/` | Grouped accordions, courier rates and payment methods |
| `/cart/` | Quantity steppers, free-shipping progress (from Rp 350.000 or with any bundle), two-sachet sample picker, bundle savings, empty and loading states |
| `/checkout/` | Contact, address, courier (GoSend limited to Jabodetabek) and payment with inline validation and an error summary |
| `/checkout/confirmation/` | States plainly that nothing was ordered, charged or shipped, and shows the demo order |

The bag lives in `localStorage` (`seri-bag-v1`); the last demo order lives in `sessionStorage`. The quiz rules are in `src/lib/quiz.ts`.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph`:

- Every page: `HealthAndBeautyBusiness` + `Store` node (address, hours, payments, price range) and `WebSite` with a `SearchAction` into `/shop/?q=`
- Home: `WebPage`, `ItemList` of best sellers
- Shop: `CollectionPage`, `BreadcrumbList`, `ItemList`
- Product: `ItemPage`, `BreadcrumbList`, `Product` with `Offer`, `AggregateRating` and `Review`
- Ingredients: `DefinedTermSet` with one `DefinedTerm` per ingredient
- Routines: `CollectionPage`, `ItemList` of bundle `Product`s with `Offer`
- Journal: `CollectionPage` + `ItemList`; articles: `Article` with author, dates and mentioned products
- FAQ: `FAQPage`
- Cart, checkout and confirmation are `noindex`, excluded from the sitemap and disallowed in `robots.txt`

`/llms.txt` summarises the store (shipping, returns, couriers, payments, hours) and links every product, bundle and article with prices; `/llms-full.txt` carries the full product data, glossary, quiz questions, articles and FAQ as Markdown, generated from the same `src/data` modules as the pages.

## Design

Soft pastel system defined in `src/styles/global.css`: blush `#F6E3DD`, sand `#F3EDE4`, sage `#9CB59A`, ink `#2B2024` on cream, with muted and sage-deep text tones checked above 4.5:1. Instrument Serif (with italic accents) for display, Outfit for body, a clamp-based type scale, a 4 and 8 px spacing scale, 24 to 32 px radii, pill buttons, soft shadows and 150 to 400 ms motion. One inline SVG icon set lives in `src/lib/icons.ts`.

## Stack

Astro 7 (static), TypeScript, hand-written CSS with custom properties, `astro:assets` for AVIF and WebP, small vanilla TypeScript modules for the bag, filters, quiz and checkout, `@showcase/seo`, Fontsource fonts.

## Photos

All photos come from Pexels and are listed with their ids in `src/data/photo-credits.json`. They were downloaded with `node scripts/fetch-pexels.mjs`. Product photos are unbranded bottles and jars on pastel or natural backdrops.

## Commands

```sh
npm run dev -w sites/seri-skin      # http://127.0.0.1:4404/weaveward-showcase/seri-skin/
npm run build -w sites/seri-skin
npm run check -w sites/seri-skin
node scripts/qa.mjs seri-skin
```
