# Armada Logistics

A Weaveward concept site for a fictional Indonesian B2B freight company. Armada runs inter-island sea freight (FCL and LCL), trucking along Java and to Bali (FTL and LTL), air cargo, warehousing and fulfilment in Cikarang and Surabaya, and project cargo from six hubs: Jakarta (Tanjung Priok), Surabaya (Tanjung Perak), Makassar, Medan (Belawan), Balikpapan and Jayapura. The brand, people, rates, shipments and certificates are fictional, and nothing is booked, sent or paid.

Live demo: https://riandra4trend.github.io/weaveward-showcase/armada-logistics/

## Pages

| Path | What it does |
|---|---|
| `/` | Animated archipelago route map, instant quote and tracking widget, LCL cut-off board, services, network facts, how it works, industries, insights, FAQ |
| `/services/` | The five services with a comparison table and a guide to choosing a mode |
| `/services/<slug>/` | Sea freight, trucking, air cargo, warehousing and fulfilment, project cargo: coverage, transit per lane, documents, cargo limits, FAQ |
| `/quote/` | Four-step quote tool with a live estimate panel (a bottom bar and sheet on mobile and iPad) |
| `/quote/confirmation/` | Printable quotation with a reference; `noindex` and left out of the sitemap |
| `/track/` | Tracking by number with sample numbers, timeline, route map position, proof of delivery and unknown-number states |
| `/network/` | Interactive hub map with a details panel per hub, plus sea, air and trucking lane tables filtered by hub |
| `/industries/` | FMCG, e-commerce, mining and energy, construction as anchored sections |
| `/insights/` and `/insights/<slug>/` | Three guides: LCL or FCL, volumetric weight, documents for inter-island shipping |
| `/about/` | Company timeline, network figures, safety practices, sample certificates, leadership |
| `/careers/` | Three roles with salaries and an application form (CV type and size checks) |
| `/contact/` | Contact form routed by topic and hub, and the six hub desks |

## Features

- **Quote engine** (`src/lib/pricing.ts`): air chargeable weight is the greater of actual weight and L x W x H / 6000, rounded up to 0.5 kg with a 10 kg minimum. Trucking LTL uses / 4000 with a 50 kg minimum. Sea LCL is charged per W/M (the greater of CBM and gross tonnes, minimum 1 W/M). FCL is priced per container type and FTL per truck type by road distance. Each estimate lists the base rate, surcharges (BAF, CFS and terminal handling, fuel, tolls, ferry, DG) and add-ons (insurance at 0.2% of declared value outside PPN, packing, customs, door pickup and delivery), then PPN 11% and the transit time. The tool validates piece limits, container and truck payloads, dangerous goods classes and contact details, and suggests FCL when LCL gets close in price
- **Maps**: `src/data/map-dots.ts` is a dot matrix of the archipelago generated once from Natural Earth 1:50m land polygons (public domain). `src/lib/routes.ts` routes sea lanes through real straits with Catmull-Rom curves, draws air arcs and runs road routes along Java's north coast. Route lines flow slowly, and the motion stops under `prefers-reduced-motion`
- **Tracking** (`src/data/tracking.ts`): five sample shipments covering at sea, delivered with POD, out for delivery by air, held for a missing MSDS, and booked. Numbers are normalised, so `arm 2611 4082` works. Malformed and unknown numbers get their own explained states
- **Forms** (`src/scripts/forms.ts`): validation on blur and on submit, with `aria-invalid`, messages linked through `aria-describedby`, a summary, and success panels that say plainly that nothing was sent
- Saved quotes and the quote draft live in `localStorage` on the visitor's device only

## Search and AI discovery

Every page renders `SeoHead` through `BaseLayout`, with a unique title, a description, a canonical URL, Open Graph tags and a single JSON-LD `@graph`.

- **Site-wide**: `Organization` with `contactPoint` (customer service and sales), `department` links to the hubs and `areaServed`, plus `WebSite`
- **Hubs**: each is a `LocalBusiness` with address, `geo`, `openingHoursSpecification`, offers and `parentOrganization`. These appear on the home, network and contact pages
- **Services**: `Service` with `provider`, `areaServed` and a `ServiceChannel`. Each service page also has a `FAQPage`
- **Quote**: `HowTo` for the quote steps
- **Insights**: `Article` with a `Person` author, plus `FAQPage`
- **Careers**: `JobPosting` for each role, with salary, location and the fictional hiring organisation
- **Other pages**: `BreadcrumbList` on every inner page, and `CollectionPage`, `ItemList`, `AboutPage` and `ContactPage` where they fit

`llms.txt` summarises the business, its pricing rules, payment and dangerous-goods policy, and links every page. `llms-full.txt` carries the full text of the services, transit tables, network, articles, roles and FAQs. Both are generated from the same data the pages render (`src/data/llms.ts`). `robots.txt` names the search and AI crawlers. The sitemap excludes `/quote/confirmation/`.

## Stack

Astro 7 (static), TypeScript strict, hand-written CSS with design tokens in `src/styles/global.css`, Archivo Variable (its width axis drives the condensed headings) and JetBrains Mono through Fontsource, and Lucide icons through `lucide-static` as one inline SVG set. Images go through Astro Image (AVIF and WebP), and `@astrojs/sitemap` builds the sitemap.

## Photos

The photos come from Pexels and are downloaded with `scripts/fetch-pexels.mjs`. Credits are in `src/data/photo-credits.json`. Maps, route lines, icons and illustrations are inline SVG.

## Commands

```sh
npm run dev -w sites/armada-logistics     # http://127.0.0.1:4411/weaveward-showcase/armada-logistics/
npm run check -w sites/armada-logistics
npm run build -w sites/armada-logistics
node scripts/qa.mjs armada-logistics
```
