# Threadform

A Weaveward concept site for Threadform, a fictional print-on-demand streetwear studio in Bandung that prints heavyweight tees, boxy tees, long sleeves and hoodies its customers design themselves. It follows the 2026 "3D t-shirt website" trend: spin the shirt, pick your style, order. Every brand fact, person, price and review is fictional, and no order or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/threadform-studio/

## Pages

| Path | What it does |
|---|---|
| `/` | A clothes rack as the hero: the eight drops hang side-on from one rail and the focused one turns to face you (drag, swipe, wheel, arrow keys, buttons or a tap to move along it); then a scroll story where one hanging garment changes base, colour and print over three chapters; drops and best sellers, how it works, fabric facts, bulk teaser, reviews, FAQ |
| `/customize/` | The configurator (details below), followed by the six steps, pricing tables and a design FAQ |
| `/shop/` | All drops with search, garment, colour, drop and size filters (a full-height sheet on phones and tablets), sorting, an empty state and a quick view dialog with sizes and add to bag |
| `/products/<slug>/` | Eight product pages with a small 3D preview in the product colour, front and back renders and a lifestyle photo, size picker with sold-out sizes, sticky mobile buy bar, "Customise this", story, measurements and reviews |
| `/bulk-orders/` | Tiers, lead times and a validated enquiry form for communities and companies with a demo success state |
| `/size-guide/` | How to measure, charts per garment and a helper that turns chest and height into a size |
| `/cart/`, `/checkout/`, `/checkout/confirmation/` | Bag with design thumbnails, edit and undoable removal and a free-shipping meter; checkout with JNE, SiCepat and GoSend (Bandung and Cimahi only), QRIS, virtual account and e-wallet, inline validation and an error summary; confirmation with the thumbnails and the demo notice. All three are `noindex` |
| `/about/`, `/faq/`, `/credits/` | Studio story, every FAQ by topic, and model, photo, font and library credits |

## The 3D garments

No usable shirt or hoodie exists on Poly Haven (CC0) or in the Khronos glTF Sample Assets (both checked; recorded in `src/data/model-credits.json` and shown on `/credits/`), so the garments are Threadform's own, made the way a garment is made:

- **Sewing pattern.** `tools/garments/build.py` runs inside Blender. It drafts a flat pattern per garment from the measurements in `src/data/garment-spec.json`, the same file that sets the print zones on the site: front and back with their sleeves, the collar band, cuffs and hem band, and for the hoodie the three pieces of its hood and the outline of its pocket
- **Cloth simulation.** The script welds the pieces along their seams (shoulders, sides, underarms and round the hood) and lets Blender's cloth solver hang the garment on a hanger, with an invisible slim form inside that gives the body a worn garment's depth, so the folds, drape and hanging sleeves are simulated. The hood falls behind the neck as a hood does on a hanger. Once the cloth has settled, the pocket is lifted off the front as a second layer and two drawstrings are laid down the chest
- **Export and pack.** Each garment goes to `public/models/<id>.glb` (metres, y up, front to +z, origin at the centre of the rail) with baked ambient occlusion in `COLOR_0` and three UV sets: cloth scale for the knit (`TEXCOORD_0`), a panel atlas in pattern centimetres (`TEXCOORD_1`) and a sleeve chart (`TEXCOORD_2`). `public/models/hanger.glb` holds the hanger bar and hook. `src/data/garment-models.json` lists the files, their bounds and the offset from pattern height to world height. `tools/garments/pack.mjs` then quantizes the attributes (`KHR_mesh_quantization`) and Meshopt-compresses each file (`EXT_meshopt_compression`) to about a quarter of a megabyte; `GLTFLoader` decodes them with the Meshopt decoder that ships with three.js. Materials are named `cloth`, `rib`, `rim` and, on the hoodie, `cord`
- **Rebuild.** In this folder run `blender -b -P tools/garments/build.py` with Blender 4.5 (on Windows `tools\garments\blender.cmd`, which finds Blender through the `BLENDER` variable or the PATH; add `--only hoodie` for one garment and `--preview` for review renders in `.qa/threadform-garments`) to simulate and export the GLB files and the manifest, then `node tools/garments/pack.mjs` to pack them, then `npm run build`, `npm run render:posters` and `npm run build` again so the posters match. The four garments take about an hour together

In the browser (`src/scene/garment.ts`):

- Models load once per garment with `GLTFLoader`; their geometries are shared by every instance, so the rack's eight garments cost four models
- Cotton is `MeshPhysicalMaterial` with sheen, the baked occlusion as vertex colour and a heather speckle for Heather Grey. The knit and rib normal maps are drawn into canvases (`src/scene/fabric.ts`) at real scale: about 0.6 mm loop columns on the body, 2 mm wales on the collar, cuffs, hem band and drawstrings. Inside faces render darker, never black. The drawstrings take the cloth colour a shade lighter, matte, and are never printed
- **Prints live in cloth space.** For each zone an overlay mesh reuses the garment's vertices, keeps the triangles of the right panel inside the zone and gets its own uv from the pattern coordinates, so a print follows every fold and is never mirrored. The overlay maps the zone canvas drawn by `src/scene/prints.ts` (the same drawing as the 2D placement map), discards everything outside the zone, keeps the knit and the occlusion, and turns slightly glossy for screen print
- Every garment hangs on its hanger: a short rail in the configurator and on product pages, one long rail on the home page. Garments swing like pendulums on their hooks and settle
- `src/scene/stage.ts` lights the cloth like a studio: a clear key from the upper front left that rakes across the folds, a soft fill from the right, a little rim from behind, a low `RoomEnvironment` through PMREM, neutral tone mapping (so colours stay true to the swatches) and a soft contact shadow

### The rack (`src/scene/rack.ts`)

The focused garment turns to face the visitor in room opened from its own half width plus the neighbour's depth, so nothing ever covers it; the others hang side-on, turned toward the focus, spaced from their real depths in the manifest (the front of one plus the back of the next) and pressed together like clothes on a full rail, loosening a little on a wide stage so the rack spans the rail. Each hanger hooks over the rail and the garment turns under its hook. When the rail moves, each garment lags and swings (a spring and damper per garment, driven by the rail's acceleration, each with a slightly different period) and settles; entering the page they slide in from the right. Drag or swipe with inertia and snap, sideways wheel or trackpad, the arrow buttons, the left and right keys when the rack has focus, or a tap on a garment. Vertical scrolling stays the page's. Under the rail the focused drop's name, garment, colour, weight and price crossfade and are announced politely to screen readers, with `Customise this` and `View drop`. On phones the rack frames the focused garment large with its neighbours cut by the edges.

Performance: pixel ratio capped at 2 (1.5 on phones), frames render only while something moves (the rack keeps a light idle sway), viewers pause off screen and dispose on `pagehide`, three.js loads only when WebGL works and motion is welcome. With reduced motion or without WebGL the home page shows a poster of the rack with every drop as a card, and the configurator shows tinted plain renders while every control, the placement map and pricing keep working. All posters and product images in `src/assets/renders/` are exported from the real scene by `scripts/render-posters.mjs` (`npm run render:posters`, against the built site).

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

Astro 7 (static, directory format), TypeScript strict, hand-written CSS with custom properties, three.js 0.187 (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`), Blender for the cloth simulation, GSAP ScrollTrigger, Canvas 2D and `localStorage`. Fonts are self-hosted through Fontsource: Unbounded (display), Inter (body) and Pirata One (a text tool option).

## Photos

22 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` and credited in `src/data/photo-credits.json` and on `/credits/`. Product images and posters are renders of the site's own 3D scene. Illustrations and icons are inline SVG.

## Commands

```sh
npm run dev -w sites/threadform-studio     # http://127.0.0.1:4415/weaveward-showcase/threadform-studio/
npm run check -w sites/threadform-studio
npm run build -w sites/threadform-studio
node scripts/qa.mjs threadform-studio
```
