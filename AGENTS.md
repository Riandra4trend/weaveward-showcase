# Weaveward Showcase

Twenty-two responsive demo websites and four business apps that show what Weaveward designs and builds. Every brand, person, product, price and review in this repository is fictional. The public build is served from GitHub Pages at `https://riandra4trend.github.io/weaveward-showcase/<slug>/`; projects whose manifest names a `domain` are also deployed to that Weaveward subdomain on Cloudflare.

This file is the single source of truth for anyone, human or agent, working in this repository.

## Layout

| Path | Holds |
|---|---|
| `sites/<slug>/` | One Astro 7 website per folder, statically generated |
| `apps/<slug>/` | One React 19 + Vite 8 business app per folder, client-side with IndexedDB |
| `packages/seo/` | `@showcase/seo`: the head tags, JSON-LD builders, `llms.txt`, `robots.txt` and base-path helpers every site uses |
| `scripts/` | Generators, the QA gate, page captures, the GitHub Pages assembly, the Cloudflare subdomain deploy and the install lock |
| `showcase/` | The landing page that lists every project at the root of the Pages site |
| `<project>/showcase.json` | The project's manifest: name, category, tagline, summary and every page with its JSON-LD types |

## Writing rules

- Never use the em dash or the en dash, in copy, code, comments, docs or commit messages. Rewrite with a comma, colon, semicolon, parentheses or a new sentence; write ranges as `10 to 12` or `10-12`
- A bullet or numbered list item carries no closing full stop
- No lorem ipsum and no placeholder copy: every page reads like a real business wrote it, in English, for an Indonesian market (prices in rupiah, Indonesian cities, local payment methods such as QRIS, bank virtual accounts and e-wallets, local couriers)
- Commits and pull requests carry no AI attribution: no `Co-Authored-By` trailer for a tool, no "Generated with" footer, no session links

## Honesty

- Every site footer shows `DEMO_NOTICE` from `@showcase/seo`. Checkout, booking and enquiry flows finish on a confirmation that says plainly that nothing was ordered, booked or paid
- Email addresses use the reserved `.example` domain (`hello@kirana.example`); phone numbers use `+62 21 0...`, which no real Jakarta line has
- Never claim a real certification, licence number, award, partner, press mention or client. If a real business would show one (BPOM, halal, ISO), show a clearly labelled sample or leave it out
- No third-party logos. Payment methods, couriers and banks appear as text labels

## Stack

| | Sites | Apps |
|---|---|---|
| Framework | Astro 7, static output, `trailingSlash: "always"`, directory build format | React 19, Vite 8, React Router 7 with `createHashRouter` (Pages has no rewrites) |
| Language | TypeScript strict | TypeScript strict |
| Styling | Hand-written CSS: design tokens as custom properties in `src/styles/global.css` plus scoped `<style>` in components. No CSS framework | Tailwind CSS 4 with theme tokens in `src/index.css` |
| Interactivity | Small vanilla TypeScript modules in `<script>` tags; cart and similar state in `localStorage` | Dexie (IndexedDB) seeded with synthetic data on first load, `dexie-react-hooks` for live queries, `recharts` for charts, `lucide-react` for icons |
| 3D | `three`, plus `gsap` (ScrollTrigger) and `lenis` where scrolling drives a scene; `@google/model-viewer` for product viewers with AR | |
| Fonts | Fontsource packages, self-hosted, `font-display: swap` | Fontsource packages |

## Responsive contract

Every page is designed for three layouts, not stretched from one:

| Layout | Range | Verified at |
|---|---|---|
| Mobile | 360 to 430 px wide | 390 x 844 |
| iPad | 744 to 1024 px wide | 820 x 1180 (portrait), and sensible at 1024 landscape |
| Laptop | 1280 to 1536 px wide | 1440 x 900 |

- No horizontal scrolling at any width from 320 to 1920
- Mobile gets a real mobile pattern (drawer or bottom bar navigation, sticky primary action such as Add to bag or Book, full-width sheets for filters), the iPad gets its own grid (two or three columns, side panels collapsed into sheets where they do not fit), and the laptop gets the full composition
- Touch targets are at least 44 x 44 px on touch layouts
- Fluid type with `clamp()`, content widths capped, images sized with `width` and `height` so nothing shifts while loading

## Search and AI discovery contract (every site page)

- Use the site's `BaseLayout`, which renders `SeoHead`: a unique title (at most 65 characters, `Page | Brand`), a meta description of 70 to 160 characters, the canonical URL, Open Graph and Twitter tags and the robots meta tag
- Exactly one `h1`; headings in order; `header`, `nav`, `main#main` and `footer` landmarks; visible breadcrumbs on inner pages
- JSON-LD (`application/ld+json`) on every page as one `@graph`: the layout adds the business node (a specific schema.org type such as `ClothingStore`, `Dentist`, `Restaurant` or `TravelAgency`) and `WebSite`; each page adds its `WebPage` subtype, a `BreadcrumbList` on inner pages and its own entities (`Product` with `Offer` and ratings, `ItemList`, `Hotel` with `HotelRoom` offers, `TouristTrip`, `Course`, `Menu`, `FAQPage` and so on). Every type a page carries is listed under that page's `jsonLd` in `showcase.json`, and the QA gate checks them
- Cart, checkout, confirmation and account pages pass `noindex` and are excluded from the sitemap (`PRIVATE_PAGES` in `astro.config.mjs`)
- `robots.txt` names the search and AI crawlers explicitly (`robotsTxt`), `sitemap-index.xml` comes from `@astrojs/sitemap`, `llms.txt` (`llmsTxt`) summarises the business, its key facts (shipping, returns, opening hours, policies, prices) and links every important page with a one-line description, and `llms-full.txt` (`llmsFullTxt`) carries the full text of the key pages as Markdown, generated from the same data the pages use
- Write for answers: state prices, policies, hours, locations and specifications in plain text near the top of the page they belong to, and add an FAQ where a real customer would ask questions
- All internal links and `public/` URLs go through `href()` from `@showcase/seo`; never hard-code the base path
- The public demo build is `noindex` because the brands are fictional. A client build sets `PUBLIC_DEMO_NOINDEX=false` and becomes indexable without any other change

## Accessibility

WCAG 2.2 AA: body text contrast of at least 4.5:1, visible focus styles, a skip link, keyboard-operable menus, dialogs (focus trapped, Escape closes, focus returns), accordions (`button` with `aria-expanded`) and tabs, labelled form fields with useful error messages, and `prefers-reduced-motion` honoured: reveal-on-scroll content must be visible immediately when motion is reduced.

## Images

- Photos come from Pexels: `node scripts/fetch-pexels.mjs sites/<slug> name=<pexelsId> ...` saves them to `src/assets/photos/` (at most 2000 px wide) and records credits in `src/data/photo-credits.json`. Astro's `<Image>` and `<Picture>` serve responsive AVIF and WebP
- Find ids on `https://www.pexels.com/search/<query>/`: each result links to `/photo/<slug>-<id>/`. Look at a photo before using it, and only use it if it fits the brand and the product it illustrates
- Compare candidates in one image before downloading: `node scripts/pexels-sheet.mjs .qa/sheets/<name>.jpg <id> <id> ...` writes a labelled contact sheet you can open and look at
- At most 45 photos per site. Illustrations, icons and diagrams are inline SVG
- Every image has a descriptive `alt`; decorative ones use `alt=""`. Only the largest image above the fold loads eagerly with `fetchpriority="high"`

## showcase.json

The manifest feeds the QA gate, the page captures, the Pages landing page and the Weaveward portfolio study, so every field must be true to what was built.

| Field | Holds |
|---|---|
| `slug`, `name`, `kind`, `category` | Set by the generator; `kind` is `site` or `app`, `category` is `E-commerce`, `Travel`, `Business`, `3D` or `Business app` |
| `tagline` | One short line in the brand's voice |
| `summary` | Two sentences: what the business is and what the site or app lets people do |
| `highlights` | Four to six one-line facts about standout features, written plainly, for example "Size guide that converts measurements to the right Kirana size" |
| `palette` | Four to eight design tokens actually used: `{ "name", "hex", "role" }` |
| `typography` | `{ "display": "...", "body": "..." }` and any third family |
| `stack` | The tools actually used, for example `["Astro 7", "TypeScript", "CSS custom properties", "three.js"]` |
| `clock` | Optional ISO date-time, for example `"2026-12-07T14:30:00+07:00"`: QA and captures start the browser clock there, for screens that depend on the time of day such as today's sales or open slots |
| `domain` | Optional host on `weaveward.com`, for example `"gerak.weaveward.com"`: `scripts/deploy-cloudflare.mjs` builds the project at the root of that host and serves it from a static-assets Cloudflare Worker attached as a custom domain |
| `pages` | Every page template: `{ "key", "name", "path", "summary", "jsonLd": [types] }`; add `"capture": "viewport"` for a page whose content lives in one pinned screen (3D scroll scenes, app screens), `"motion": true` to capture with animation on, `"settleMs"` to wait longer before a capture, and `"setup"` (a JavaScript expression) to put the page into a state first, such as opening a dialog |

## Dependencies

Everything listed in a project's `package.json` is installed at the root. To add a package, run from the repository root:

```powershell
node scripts/with-lock.mjs npm install <package> -w sites/<slug>
```

Never run a bare `npm install`, and never delete `node_modules` or `package-lock.json`: other projects are being built from the same workspace.

## Commands

| Command | What it does |
|---|---|
| `npm run dev -w sites/<slug>` | Development server on the project's own port (see its config) |
| `npm run build -w sites/<slug>` | Production build into `dist/` |
| `npm run check -w sites/<slug>` | `astro check` for sites, `tsc --noEmit` for apps |
| `node scripts/qa.mjs <slug>` | Serves `dist/` like GitHub Pages and checks every manifest page at laptop, iPad and mobile sizes; screenshots and `report.json` go to `.qa/<slug>/` |
| `node scripts/capture.mjs <slug>` | Full-page WebP captures for the Weaveward portfolio in `.captures/<slug>/` |
| `npm run build:pages` | Builds everything and assembles the GitHub Pages artifact in `_site/` |
| `node scripts/deploy-cloudflare.mjs <slug>` | Builds a project with a `domain` for the root of that host and deploys it with Wrangler (signed in to the account that holds `weaveward.com`); `--all` deploys every such project, `--dry-run` builds without deploying |
| `npm run serve` | Serves `_site/` (or every built `dist/`) at `http://127.0.0.1:4300/weaveward-showcase/` |

## Definition of done for a project

1. Every page in its brief exists with complete, coherent content, and every flow works end to end (filters, search, cart, checkout, booking, calculators, forms with validation, persisted state)
2. `npm run check` and `npm run build` pass with no errors
3. `node scripts/qa.mjs <slug>` passes with zero errors, and its warnings were reviewed
4. Every screenshot in `.qa/<slug>/` was looked at, at all three sizes, and anything cramped, misaligned, clipped, empty or unbalanced was fixed
5. `showcase.json` lists every page template with a one-sentence summary and its JSON-LD types, plus the project's tagline and summary
6. The project's `README.md` explains what it is, its pages and features, its search and AI discovery implementation (JSON-LD per page, `llms.txt`), the stack and where its photos come from
