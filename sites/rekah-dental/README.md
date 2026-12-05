# Rekah Dental

A Weaveward concept site for a fictional dental clinic group with clinics in Kemang (Jakarta Selatan) and Dago (Bandung). Calm, clean and trustworthy: white, mint teal, sky tint surfaces, a sparing warm coral accent and Lexend throughout. Every person, price, story and address is fictional, and the footer of every page carries the shared demo notice.

Live demo: https://riandra4trend.github.io/weaveward-showcase/rekah-dental/

## Pages

| Path | What it does |
|---|---|
| `/` | Hero with booking call to action and a live "next free check-up" slot (switchable between both clinics), treatments, why Rekah (no awards, just how we work), dentists, clinics with open-now status, illustrative patient stories, guides, FAQ and an emergency strip |
| `/treatments/` | Eight treatments as filterable photo cards (everyday, specialist, cosmetic, urgent) plus a route to a general consultation |
| `/treatments/<slug>/` | What it is, who it is for, numbered steps, duration, visits, rupiah price range, aftercare, FAQ, the dentists who provide it and a sticky price and booking card |
| `/dentists/` | Six dentist cards filterable by clinic and a tabbed weekly roster per clinic |
| `/dentists/<slug>/` | Portrait, focus areas, languages, fictional education, weekly schedule per clinic and the dentist's next free slot |
| `/clinics/`, `/clinics/kemang/`, `/clinics/dago/` | Comparison table; per clinic an hours table with today highlighted, facilities, parking, accessibility, an illustrated map, directions and the team |
| `/pricing/` | Full price list, payment methods, a 0 percent orthodontic instalment calculator, insurance reimbursement steps and payment FAQ |
| `/book/` | Six-step booking wizard (reason, clinic, dentist or first available, date and time, patient details, review) |
| `/book/confirmation/` | Booking ticket, `.ics` download, what to bring, cancel with slot release, demo notice; `noindex` and excluded from the sitemap |
| `/resources/` and three guides | Dental emergency first steps, braces vs clear aligners, a child's first dental visit; each with a general-information note |
| `/faq/` | Searchable FAQ grouped by topic, with an empty state |
| `/contact/` | Validated message form with success state, emergency line and both clinics' details |

## Booking engine

`src/lib/booking.ts` computes availability in the browser, in Jakarta time:

- Each dentist's weekly schedule (`src/data/dentists.ts`) is clipped to the clinic's opening hours, minus the lunch break (12:00 to 13:00, Fridays 11:30 to 13:00), clinic closures, the next 90 minutes and anything beyond eight weeks
- Start times step every 30 minutes and must fit the treatment's length (30, 60 or 90 minutes)
- A deterministic hash marks roughly a third of each diary as held by other (simulated) patients, so the calendar looks like a real practice
- Bookings saved in `localStorage` (`rekah-bookings`) remove their slots; the slot is re-checked at confirmation, so two tabs cannot book the same chair, and one phone number cannot hold two overlapping appointments
- The wizard draft lives in `localStorage` (`rekah-booking-draft`) and the step in the URL hash, so Back, the stepper and the browser's back button all keep progress; changing an earlier answer only clears the answers it invalidates
- Links can prefill the wizard: `/book/?reason=whitening&clinic=dago&dentist=sekar-ayuningtyas&date=2026-12-09&time=13:00`

## Search and AI discovery

- `BaseLayout` renders `SeoHead` from `@showcase/seo` (title, description, canonical, Open Graph, robots) and one JSON-LD `@graph` with the group-level `Dentist` node (with `subOrganization`, `contactPoint` and `medicalSpecialty`), `WebSite` and a `BreadcrumbList` on inner pages
- Per page: `Dentist` per clinic with `openingHoursSpecification`, `geo`, `address`, `medicalSpecialty` and `availableService`; `Person` for dentists (`jobTitle`, `worksFor`, `knowsLanguage`); `MedicalProcedure` with an `Offer` carrying a `PriceSpecification` range; `MedicalWebPage`; `Article`; `FAQPage`; `OfferCatalog` on pricing; `ProfilePage`, `CollectionPage`, `ContactPage` and `ItemList` where they fit. `showcase.json` lists the types per page
- `/llms.txt` lists key facts (addresses, hours, closures, emergency line, prices, payment, insurance, booking policy) and every important page; `/llms-full.txt` carries treatments, prices, clinics, dentists, guides and FAQ as Markdown, generated from the same data files as the pages
- `robots.txt` names search and AI crawlers via `robotsTxt` and disallows `/book/confirmation/`, which is also excluded from `sitemap-index.xml` through `PRIVATE_PAGES` in `astro.config.mjs`

## Stack

Astro 7 (static, directory format), TypeScript strict, hand-written CSS with design tokens in `src/styles/global.css` (fluid type with `clamp()`, 4 px spacing scale, radii, elevation, AA-checked colours, 150 to 400 ms motion), Astro `<Picture>` for AVIF and WebP, Lexend via Fontsource, small vanilla TypeScript modules for interactivity, `@astrojs/sitemap`.

## Photos and illustrations

Photos come from Pexels via `scripts/fetch-pexels.mjs`; ids and pages are recorded in `src/data/photo-credits.json`. The logo, icon set (`src/lib/icons.ts`), line illustrations and the two neighbourhood maps are original inline SVG.

## Commands

```sh
npm run dev -w sites/rekah-dental     # http://127.0.0.1:4408/weaveward-showcase/rekah-dental/
npm run check -w sites/rekah-dental
npm run build -w sites/rekah-dental
node scripts/qa.mjs rekah-dental
```
