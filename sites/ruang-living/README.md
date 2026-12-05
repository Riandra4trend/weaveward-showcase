# Ruang Living

A design-led furniture and home store from Jakarta, built with Jepara teak workshops, where every modelled piece can be turned in 3D, switched between fabrics, placed in your room in AR and laid out to scale before checkout. Ruang Living is a fictional brand made by Weaveward for its portfolio: the people, products, prices and reviews are invented, and no order or payment is ever processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/ruang-living/

## Pages

| Path | What it does |
|---|---|
| `/` | three.js room vignette (sofa, wall sconce, pouf, planter) with contact shadows, slow camera drift, pointer parallax and numbered hotspots that open product cards; featured 3D cards; shop by room; craft story; AR and planner tools; a shoppable look; reviews |
| `/shop/` and `/shop/<category>/` | 15 products in sofas, chairs and poufs, lighting and decor; search, 3D and AR filter, room, material and price filters, sorting, URL-synced state, active filter chips, a bottom sheet on touch layouts and a designed empty state |
| `/products/<slug>/` | Large `<model-viewer>` stage with orbit and zoom limits, colour variants through `KHR_materials_variants`, a measured dimensions overlay, turntable and reset, "View in your room" AR (WebXR, Scene Viewer, Quick Look; shown only when the device supports it), loading, error and no-WebGL states; specs, materials, care, delivery and assembly, reviews, related pieces and a sticky mobile Add to bag bar. Pieces without a model use photographs |
| `/room-planner/` | Top-down SVG planner: room width and depth in cm, true-size footprints, pointer drag with 5 cm snapping, arrow-key moves, 90 degree rotation, warnings for overlaps, walls, the door swing and walkways under 45, 60 or 90 cm; saved in `localStorage`; add the whole layout to the bag |
| `/inspiration/` | Four styled rooms with hotspots that open the closest Ruang pieces |
| `/cart/`, `/checkout/`, `/checkout/confirmation/` | Bag with colour and quantity changes and undo; checkout with validation, city-aware white-glove or courier delivery, assembly, delivery dates and QRIS, virtual account, e-wallet or card; a confirmation that states nothing was ordered or paid. All three are `noindex` and out of the sitemap |
| `/about/`, `/faq/`, `/credits/` | Workshop story; grouped FAQ accordions; authors and licences for every model and photo |

## 3D

- Models: nine glTF-Binary files from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) repository, each licence checked in the model's `metadata.json` (CC0 1.0 or CC BY 4.0) and recorded in `src/data/model-credits.json`, shown on `/credits/` and under each product
- Optimisation: `gltf-transform optimize --compress false --texture-compress webp --texture-size 1024` (2048 for the Glam Velvet Sofa hero piece), with prune and dedup, keeping the scene graph so material variants survive. No Draco or meshopt, so no decoder is fetched. Files live in `public/models/` and range from 0.4 to 2.8 MB
- Posters: `node sites/ruang-living/scripts/render-posters.mjs` renders a transparent PNG per model with the same model-viewer lighting as the live viewers; `node sites/ruang-living/scripts/render-hero.mjs` (after a build) renders the hero stills shown before the three.js scene is ready and when WebGL is unavailable
- `three` is pinned to 0.183 for model-viewer 4.4, and `vite.resolve.dedupe` keeps one copy in the bundle

## Search and AI discovery

- Every page renders `SeoHead` from `@showcase/seo` through `BaseLayout`: unique title and description, canonical, Open Graph and Twitter tags, robots meta, and one JSON-LD `@graph`
- Site-wide nodes: `FurnitureStore` (address, opening hours, payment methods, price range) and `WebSite` with a `SearchAction` into `/shop/?q=`
- Per page: `WebPage`, `CollectionPage` with `ItemList` (shop, categories, inspiration), `ItemPage` with `Product`, `Offer` (shipping and return policy), `AggregateRating`, `Review` and `subjectOf` a `3DModel` whose `encoding` is a `MediaObject` pointing at the `.glb` with `encodingFormat` `model/gltf-binary`; `AboutPage`, `CheckoutPage`, `FAQPage` and a `BreadcrumbList` on every inner page
- `robots.txt` names search and AI crawlers, `sitemap-index.xml` excludes bag and checkout pages, `llms.txt` summarises prices, delivery, returns, payments and every product, and `llms-full.txt` carries the product, planner, look, FAQ and about text, all generated from `src/data/`

## Stack

Astro 7 (static, view transitions), TypeScript, hand-written CSS with custom properties, three.js, `@google/model-viewer`, GSAP, glTF Transform, Instrument Serif and Instrument Sans from Fontsource.

## Photos

22 photographs from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`. They show interiors, teak, rattan and Jepara-style craft, used as styling and settings rather than as the exact products.

## Commands

```bash
npm run dev -w sites/ruang-living      # http://127.0.0.1:4414/weaveward-showcase/ruang-living/
npm run check -w sites/ruang-living
npm run build -w sites/ruang-living
node scripts/qa.mjs ruang-living
```
