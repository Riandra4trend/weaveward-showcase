# Kala Sparkling

A Weaveward concept site for a fictional Indonesian botanical soda: low-sugar sparkling drinks brewed in Bandung with real fruit and spice, sold in 330 ml cans in four flavours (Jahe Lemon, Markisa, Rosella and Serai Pandan). The brand, growers, stockists, prices and reviews are invented, and no order or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/kala-sparkling/

## Pages

| Path | What it does |
|---|---|
| `/` | The 3D scroll story (hero, four flavour chapters, the line-up), then ingredients from named grower regions, a sugar comparison table, a bundle teaser with add to bag and a short FAQ |
| `/flavors/<slug>/` | One page per flavour: an interactive 3D can (drag to rotate with inertia, idle spin, wheel or pinch zoom within limits, keyboard arrows and plus/minus, a chill toggle that adds condensation), tasting notes, botanicals and origins, a nutrition facts table, pairing ideas, a single / 6-pack / 12-pack buy box and a sticky Add to bag bar on phones |
| `/shop/` | Every flavour with a pack-size switch, the three mixed bundles (Discovery Four, Mixed Dozen, Gathering Crate) and a filter for flavours or bundles |
| `/cart/` | Bag with quantity steppers, removal with undo, a free-shipping progress bar, empty and loading states (noindex) |
| `/checkout/` | Contact, address, courier (JNE, SiCepat, GoSend where available) and payment (QRIS, virtual accounts, e-wallets) with inline validation and an error summary (noindex) |
| `/checkout/confirmation/` | The demo order with its number and lines, stating that nothing was ordered or paid (noindex) |
| `/story/` | The founding story, a timeline, a schematic map of grower regions, grower profiles and the brewing process |
| `/stockists/` | 18 venues in 7 cities, filtered by city, search, venue type, flavour and chilled fridge, with a bottom sheet for filters on phones |
| `/faq/` | Questions grouped by topic with an accordion |

## The 3D build

- `src/scene/can.ts` builds the can procedurally: `LatheGeometry` profiles for the domed base and chime, the label body, the tapered shoulder, neck, rolled rim and lid, an extruded pull tab with a rivet, instanced condensation droplets and a soft contact shadow. Metal is a brushed aluminium `MeshPhysicalMaterial` (metalness 1, anisotropy, a canvas roughness map); the scene environment is `RoomEnvironment` through `PMREMGenerator`. A shader patch adds a fresnel rim glow and, on labels, a liquid wipe between two label textures
- `src/scene/label.ts` draws each label at runtime on a canvas: wordmark, flavour name, the botanical illustration, a numbers panel and small print with ingredients, nutrition and a barcode. The illustrations live in `src/data/botanicals.ts` as SVG path data, so the same shapes render as inline SVG in the pages and as `Path2D` on the label
- `src/scene/story.ts` drives the home story: a 500 svh track with a sticky stage, GSAP ScrollTrigger maps scroll progress to six chapters and Lenis smooths the wheel. Each chapter turns the can to a new side; the label wipes to the next flavour; text blocks fade out rising 20 px while the next enters a beat later; a radial-gradient stage changes colour over 600 ms through registered custom properties; a strong back rim light makes the edges glow; in the last chapter the other three cans slide in and line up, with HTML labels projected under each can
- `src/scene/viewer.ts` is the flavour page viewer
- `src/scene/stage.ts` caps the pixel ratio (2 on desktop, 1.5 on phones); scenes render only while on screen and the tab is visible, and are disposed on `pagehide` (and rebuilt when a page returns from the back-forward cache)
- Fallback: an inline script in the head adds `has-3d` only when WebGL works and motion is welcome. Otherwise the story chapters are ordinary stacked sections and the viewer shows a still render. The stills in `src/assets/cans/` were exported from the same scene with `npm run render:cans` (start `npm run dev` first); they also serve as posters while WebGL loads and as product images in the shop, bag and JSON-LD

All product facts (calories, sugar, volume, ingredients, prices, origins) are HTML text, so search engines and assistants can read them without running the 3D.

## Search and AI discovery

Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and adds the `Organization` and `WebSite` nodes to one JSON-LD `@graph`.

| Page | JSON-LD |
|---|---|
| Home | `WebPage`, `ItemList` of the flavours, `FAQPage` |
| Flavour | `ItemPage`, `BreadcrumbList`, `Product` with `Offer` and `additionalProperty` (`PropertyValue` for calories, sugar, volume and caffeine) |
| Shop | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Story | `AboutPage`, `BreadcrumbList` |
| Stockists | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| FAQ | `WebPage`, `BreadcrumbList`, `FAQPage` |
| Bag, checkout, confirmation | `WebPage` or `CheckoutPage`, noindex and excluded from the sitemap |

`/llms.txt` summarises the brand with prices, shipping, returns, shelf life, payment, stockists and contacts and links every page; `/llms-full.txt` carries the full text of the home comparison, each flavour, the shop, story, stockists and FAQ, generated from the same data files the pages use. `robots.txt` names search and AI crawlers and disallows the bag and checkout.

## Stack

Astro 7 (static, directory output), TypeScript, hand-written CSS with design tokens in `src/styles/global.css`, three.js, GSAP ScrollTrigger, Lenis, Canvas 2D, Fontsource Anton and DM Sans, and `localStorage` for the bag and the last order.

## Photos

Ingredient, grower and cafe photography comes from Pexels via `scripts/fetch-pexels.mjs`; the list with source pages is in `src/data/photo-credits.json`. Can renders, label artwork, botanical illustrations, the map and icons were made for this site.

## Commands

```sh
npm run dev -w sites/kala-sparkling          # http://127.0.0.1:4413/weaveward-showcase/kala-sparkling/
npm run build -w sites/kala-sparkling
npm run check -w sites/kala-sparkling
npm run render:cans -w sites/kala-sparkling  # re-export the can stills (dev server running)
node scripts/qa.mjs kala-sparkling
```
