# Threadform

A Weaveward concept site for Threadform, a fictional print-on-demand streetwear studio in Bandung that prints heavyweight tees, boxy tees, long sleeves and hoodies its customers design themselves. It follows the 2026 "3D t-shirt website" trend: spin the shirt, pick your style, order. Every brand fact, person, price and review is fictional, and no order or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/threadform-studio/

## Pages

| Path | What it does |
|---|---|
| `/` | Scroll story on a sticky 3D stage: the shirt spins slowly in the hero, then changes base, colour and print over three chapters; drops and best sellers, how it works, fabric facts, bulk teaser, reviews, FAQ |
| `/customize/` | The configurator (details below), followed by the six steps, pricing tables and a design FAQ |
| `/shop/` | All drops with search, garment, colour, drop and size filters (a full-height sheet on phones and tablets), sorting, an empty state and a quick view dialog with sizes and add to bag |
| `/products/<slug>/` | Eight product pages with a small 3D preview in the product colour, front and back renders and a lifestyle photo, size picker with sold-out sizes, sticky mobile buy bar, "Customise this", story, measurements and reviews |
| `/bulk-orders/` | Tiers, lead times and a validated enquiry form for communities and companies with a demo success state |
| `/size-guide/` | How to measure, charts per garment and a helper that turns chest and height into a size |
| `/cart/`, `/checkout/`, `/checkout/confirmation/` | Bag with design thumbnails, edit and undoable removal and a free-shipping meter; checkout with JNE, SiCepat and GoSend (Bandung and Cimahi only), QRIS, virtual account and e-wallet, inline validation and an error summary; confirmation with the thumbnails and the demo notice. All three are `noindex` |
| `/about/`, `/faq/`, `/credits/` | Studio story, every FAQ by topic, and model, photo, font and library credits |

## The 3D garments

No usable shirt or hoodie exists on Poly Haven (CC0) or in the Khronos glTF Sample Assets (both checked; the result is recorded in `src/data/model-credits.json` and shown on `/credits/`), so every garment is built procedurally in `src/scene/garment.ts`:

- The torso is swept from keyframed superellipse rings (monotone cubic interpolation, so the silhouette never overshoots), with a scooped front neckline, shoulder slope, hem ripple and soft drag folds
- Sleeves are swept along a bending centre line that starts inside the body; long sleeves and hoodies get rib cuffs, the hoodie a hood, a rib hem band, a kangaroo pocket and drawcords with metal tips
- Cotton is `MeshPhysicalMaterial` with sheen, a single-jersey knit normal map and a rib normal map generated into canvases (`src/scene/fabric.ts`), and a heather speckle for Heather Grey; inside faces render darker
- `src/scene/stage.ts` sets up studio lights, a `RoomEnvironment` through PMREM, neutral tone mapping and a contact shadow rendered from the garment's depth and blurred twice
- Prints are `DecalGeometry` projections on the front, back and left sleeve, textured from canvases drawn by `src/scene/prints.ts`, which also draws the 2D placement map so the two always agree

Performance: pixel ratio capped at 2 (1.5 on phones), frames render only while something moves (drag, damping, view tweens, the hero spin), viewers pause off screen and dispose on `pagehide`, three.js loads only when WebGL works. With reduced motion or without WebGL the home page shows posters and the configurator shows tinted plain renders while every control, the placement map and pricing keep working. The posters and product images in `src/assets/renders/` are exported from the same scene by `scripts/render-posters.mjs` (start the dev server, then run `node sites/threadform-studio/scripts/render-posters.mjs`).

## Configurator features

- Orbit with damping, wheel or pinch zoom within limits, zoom buttons, front, back and side views
- Garment and fabric weight, 10 colours applied live
- Print zones with up to four layers each: six original SVG graphics (`src/data/graphics.ts`: Bandung Block, Gunungan, Ombak, Kawung Grid, Tangkuban, Angklung, lettered in a grid alphabet drawn as rectangles), PNG or JPG upload read with `FileReader` and kept on the device, and text in Unbounded, Inter or Pirata Gothic with ink colour and curve
- Placement map with drag, a resize handle, a rotate handle with 45 degree snapping, a scale slider, rotate slider and 90 degree buttons, and keyboard control (arrows, brackets, plus and minus, Delete)
- DTG or screen print (24 piece minimum, with a one-tap switch back to DTG), S to XXL quantities and live tiers at 12, 24 and 48 pieces with a meter and "add N more" nudge
- Undo and redo (buttons and Ctrl+Z / Ctrl+Shift+Z), draft autosave, My designs in `localStorage` with previews, delete with undo, share links that encode the design in the URL hash (uploads stay local), and add to bag with a thumbnail rendered from the 3D view; bag lines reopen in the configurator for editing

## Search and AI discovery

- `BaseLayout` renders `SeoHead` with a unique title and description, canonical URL, Open Graph and Twitter tags, and one JSON-LD `@graph` per page with `ClothingStore` (address, hours, payment, price range) and `WebSite` with a `SearchAction` into the shop search
- Per page: `WebPage` on home with `ItemList` and `FAQPage`; `HowTo` with `HowToStep`s, one `Product` per garment with an `AggregateOffer` for the tier range and `FAQPage` on `/customize/`; `CollectionPage` with `ItemList` on `/shop/`; `ItemPage` with `Product`, `Offer` (shipping details and return policy), `AggregateRating` and `Review` on product pages; `ContactPage` with an `OfferCatalog` of tiers and `FAQPage` on `/bulk-orders/`; `AboutPage`, `FAQPage` and `BreadcrumbList` on every inner page; `CheckoutPage` on checkout
- `robots.txt` names search and AI crawlers and disallows cart and checkout; `sitemap-index.xml` excludes private pages; `llms.txt` and `llms-full.txt` are generated from the same data the pages render (`src/data/llms.ts`): prices, tiers, couriers, payments, returns, hours, sizes and every product
- Every product fact (price, weight, colour, print, sizes, measurements, reviews) is in the HTML, not only in the 3D view

## Stack

Astro 7 (static, directory format), TypeScript strict, hand-written CSS with custom properties, three.js 0.187 (`DecalGeometry`, `OrbitControls`, `RoomEnvironment`), GSAP ScrollTrigger, Canvas 2D and `localStorage`. Fonts are self-hosted through Fontsource: Unbounded (display), Inter (body) and Pirata One (a text tool option).

## Photos

22 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` and credited in `src/data/photo-credits.json` and on `/credits/`. Product images and posters are renders of the site's own 3D scene. Illustrations and icons are inline SVG.

## Commands

```sh
npm run dev -w sites/threadform-studio     # http://127.0.0.1:4415/weaveward-showcase/threadform-studio/
npm run check -w sites/threadform-studio
npm run build -w sites/threadform-studio
node scripts/qa.mjs threadform-studio
```
