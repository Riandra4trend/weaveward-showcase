# Lereng Coffee Roasters

A Weaveward showcase site for a fictional Bandung coffee roaster that buys from seven Indonesian highlands: Gayo (Aceh), Kerinci (Jambi), Java Preanger, Kintamani (Bali), Toraja, Flores Bajawa and Wamena (Papua). It sells whole beans, drip bags, brewing gear and subscriptions and runs a roastery cafe. Every brand fact, person, price and review is fictional, and no order or payment is ever processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/lereng-coffee/

## Pages

| Path | What it does |
|---|---|
| `/` | Arched pour-over hero on contour lines, origin ticker, December's roast with flavour profile, bestsellers, shop by origin, cherry to cup story, subscription pitch, brew guides, roastery cafe, newsletter with validation |
| `/shop/` | 16 coffees (14 whole bean, 2 drip bag boxes) and 7 gear items; search, sort and filters for origin, process (washed, natural, honey, wet-hulled), roast level, flavour family and product type; filters sync to the URL; bottom sheet with focus trap on tablet and mobile; empty state |
| `/coffee/<slug>/` | 16 coffee pages: illustrated bag gallery, tasting-note chips, bag size and grind selectors that change the price, profile bars (acidity, sweetness, body, bitterness), roast scale, altitude, process, varietal, producer story, recommended recipe, reviews, related coffees, sticky add to bag bar on touch layouts |
| `/gear/<slug>/` | 7 gear pages (drippers, kettles, hand grinder, scale) with specifications, box contents, linked brew guides, reviews and pairings |
| `/quiz/` | Find your coffee: brew method, up to two flavour families, milk or black; scores every coffee and returns a match with reasons, the right grind, add to bag and alternatives |
| `/subscribe/` | Subscription builder: roaster's choice or a named coffee, 200 g to 1 kg, grind, every 1, 2 or 4 weeks; live price per delivery, savings per delivery and per year, first roast date; adds a subscription line to the bag |
| `/brew/` and `/brew/<slug>/` | Guide index plus V60, French press and kopi tubruk guides with a ratio calculator (coffee grams and a ratio slider, every pour target rescales) and a step timer with progress ring and screen reader announcements |
| `/origins/` | Hand drawn SVG map of Indonesia (equirectangular projection of simplified island outlines) with tappable pins, routes to the roastery and accessible tabs for each region |
| `/cafe/` | Hours with an open now badge in Asia/Jakarta time, menu highlights with prices, photo strip, visiting tips, illustrated location map |
| `/faq/` | Grouped accordions on shipping, payment, freshness, subscriptions and returns |
| `/cart/`, `/checkout/`, `/checkout/confirmation/` | Bag in localStorage with quantity, remove and undo; checkout with validation and an error summary, JNE, SiCepat and GoSend Instant (Bandung and Cimahi only), QRIS, bank virtual account and e-wallet; confirmation that says plainly nothing was ordered or paid. All three are `noindex` and excluded from the sitemap |

## Design system

- Colours: cream `#F4ECDF`, roasted brown `#2A1A12`, terracotta `#C2552D` (with `#A8431F` for text and buttons at AA contrast), leaf green `#3F6B4C`, honey `#E0A345`, paper `#FBF7F0`
- Type: Fraunces Variable with the SOFT and WONK axes for display and italic accents, DM Sans Variable for body; fluid scale with `clamp()` from 14 px labels to 100 px hero
- Spacing on a 4 px base, radii from 8 to 36 px plus pills, three elevation levels, motion from 150 to 400 ms with ease-out and spring curves; `prefers-reduced-motion` turns off animation and shows reveal content at once
- Procedural topographic contour lines (`src/lib/contour.ts`, seeded) behind sections, on every coffee bag and in the footer: lereng means slope
- Coffee packaging is drawn in SVG (`BagArt.astro`) in each origin's colour, so the product grid is consistent without stock product shots; flavour family icons (`FlavourIcon.astro`) and the icon set (`src/lib/icons.ts`) are original inline SVG

## Search and AI discovery

- `BaseLayout` renders `SeoHead` from `@showcase/seo` with a unique title, description, canonical, Open Graph, Twitter and robots tags, and one JSON-LD `@graph` per page
- Every page carries `Organization`, `CafeOrCoffeeShop` (address, geo, opening hours, menu link, price range) and `WebSite` with a `SearchAction` that targets `/shop/?q=`
- Page entities: `ItemList` (home, shop, brew, origins), `Product` with `Offer`, `UnitPriceSpecification` per size, `additionalProperty` (origin, process, altitude, varietal, roast, notes), `AggregateRating` and `Review` (coffee and gear pages, plus the subscription `Product`), `HowTo` with steps, tools and supplies (brew guides), `Place` with coordinates (origins), `Menu` with sections and items (cafe), `FAQPage` (FAQ and subscribe), `BreadcrumbList` on every inner page
- `robots.txt` names search and AI crawlers and disallows the bag and checkout; `sitemap-index.xml` excludes private pages; `llms.txt` lists every coffee, gear item, guide and page with prices, shipping, payment, subscription, returns and hours; `llms-full.txt` carries the full catalogue, origins, recipes, menu and FAQ as Markdown generated from the same data files the pages use

## Stack

Astro 7 (static, directory output), TypeScript strict, hand-written CSS with custom properties, vanilla TypeScript modules for the cart, filters, quiz, builder, calculator and timer, `localStorage` for the bag and last order, `astro:assets` for AVIF and WebP, `@astrojs/sitemap`, Fontsource for Fraunces and DM Sans.

## Data

- `src/data/coffees.ts`, `gear.ts`, `origins.ts`, `brew.ts`, `content.ts` (FAQ and cafe menu), `site.ts` (brand facts and policies)
- `src/lib/pricing.ts` holds every price rule (sizes, grind fees, subscription discounts, couriers, payments) and is shared by pages, client scripts and `llms.txt`

## Photos

41 photos from Pexels, downloaded with `scripts/fetch-pexels.mjs` into `src/assets/photos/` and credited in `src/data/photo-credits.json`: pour-over brewing, coffee cherries and drying beds, Indonesian highland landscapes for each origin, roasting, cupping, cafe interiors and brewing gear.

## Commands

```sh
npm run dev -w sites/lereng-coffee     # http://127.0.0.1:4402/weaveward-showcase/lereng-coffee/
npm run check -w sites/lereng-coffee
npm run build -w sites/lereng-coffee
node scripts/qa.mjs lereng-coffee
```
