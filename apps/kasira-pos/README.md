# Kasira POS

Kasira is a Weaveward concept app: a point-of-sale and inventory ERP for multi-outlet cafes and retail. The demo tenant is Lumbung Roti & Kopi, a fictional cafe and bakery with outlets in Kemang (Jakarta) and Jalan Riau (Bandung). Every person, product, price and order is fictional, and all data stays in the browser.

Live demo: https://riandra4trend.github.io/weaveward-showcase/kasira-pos/

## What it does

The app opens straight into a signed-in session as the owner. The user menu (top right) switches between Owner, Manager and Cashier so you can see role-based access: cashiers cannot open the dashboard, reports or settings, and a manager PIN is asked for discounts above the limit (20% by default) and for refunds. The demo PIN for the Kemang manager is shown in the PIN dialog.

On first load a seeded PRNG generates the data into IndexedDB behind a short preparing screen: two outlets, 50 menu items with modifiers, 20 retail items, 25 ingredients with recipes, 6 suppliers, 300 loyalty members and 60 days of history (about 3,000 orders, two shifts a day per outlet, purchase orders, transfers, a stock count and the movement ledger). The trading day rolls over at 06.00, so the dashboard shows the last trading day when opened after midnight. Settings, Demo data resets everything.

## Screens

| Route | Screen |
|---|---|
| `#/` | Dashboard: today against the same day last week, period net sales, transactions, average basket and gross margin with trends, sales by hour, daily trend, top products, payment mix, low-stock alerts, outlet switcher and date range |
| `#/register` | Register: category tabs, photo grid (a list on phones), search with SKU and barcode entry (Enter adds an exact match), modifiers dialog (size, sugar, milk, extras, note), cart with quantities, line and order discounts with manager PIN above the limit, order note, member lookup or quick create with points redemption, dine-in with table, takeaway or delivery partner, hold and resume tickets, payment and receipt. Shortcuts: F2 search, F4 hold, F8 pay, Esc closes any dialog |
| `#/orders` | Order history with search and filters, a detail drawer, receipt reprint and full or partial refunds with optional restock |
| `#/shifts` | Open with a float, cash in and out, close by denomination count with expected, counted and variance, printable shift report and history |
| `#/products` | Menu and retail CRUD (name, SKU, barcode, category, price, cost, PPN, modifier groups, outlet availability, photo, recipe with live cost and margin), categories and modifier groups |
| `#/inventory` | Stock per outlet with thresholds and value, adjustments with reasons, transfers (request, send, receive), stock counts with variance and the movement ledger |
| `#/purchasing` | Suppliers and purchase orders (draft, sent, partially received, received); receiving raises stock and re-weights the moving-average cost |
| `#/customers` | Members with tiers, points and spend, quick create, profile with purchase history and a points ledger |
| `#/promotions` | Happy hour (percent off a category in a time window), buy 2 get 1 and bundle price rules, applied automatically by the register's pricing engine |
| `#/reports` | Sales by day, product, category, payment method and staff, an hour heatmap, gross profit and a PPN summary, each with CSV export |
| `#/settings/:tab` | Outlets, tax and service charge, receipt header and footer with a live 80 mm preview, staff, the roles permissions matrix and Reset demo data |

## How a sale flows through the system

`src/lib/pricing.ts` prices a cart: modifiers, promotions (happy hour, then buy X get Y, then bundles), line discounts, the order discount and points redemption, then the 5% service charge for dine-in and PPN 11% (both configurable). Every discount, service and tax amount is allocated to the lines, so refunds and reports reconcile to the rupiah. `completeSale` in `src/db/actions.ts` writes the order, deducts recipe ingredients (or the retail item) with ledger rows, updates the member's points and spend, and removes a resumed held ticket. The shift summary, dashboard and reports all read the same orders.

Payments support cash with quick amounts and change, QRIS (a real EMVCo-style payload with the amount and a CRC, rendered as an inline SVG QR code; the merchant ID is fictional), card with an approval code, e-wallets and split payments. QRIS, card and e-wallet approvals are simulated, and the success screen says plainly that no money moved. The receipt is an 80 mm layout that prints on its own through print CSS.

## Design

- Inter Variable throughout, tabular figures for every amount
- Emerald brand (#059669) for accents and charts, emerald 700 (#047857) for filled controls so white text passes AA, slate 900 (#0F172A) sidebar, white cards on a cool grey canvas
- Fluid display sizes with `clamp()`, a 4/8 px spacing scale, radii of 8, 12 and 16 px, three elevation levels and 150 to 320 ms motion with a quart ease-out; `prefers-reduced-motion` is honoured
- Laptop: full sidebar and the register with a side cart panel. iPad: icon rail; the register keeps a side cart at 1024 px landscape and turns it into a slide-over at 820 px portrait. Phone: bottom bar plus drawer, the register becomes a product list with a floating cart button and a full-height cart sheet, and tables become card lists
- Native `<dialog>` for every modal, drawer and sheet: focus is trapped, Escape closes and focus returns to the opener
- One icon set (lucide-react), designed empty, loading and error states, toasts for every action

## Search and AI discovery

Kasira is a signed-in business app, so it is deliberately not indexed: `index.html` carries `noindex, nofollow`, there is no sitemap, `llms.txt` or JSON-LD, and the showcase manifest lists no JSON-LD types for its screens.

## Stack

React 19, Vite 8, TypeScript (strict), Tailwind CSS 4 with theme tokens in `src/index.css`, React Router 7 with `createHashRouter`, Dexie with `dexie-react-hooks` for live IndexedDB queries, Recharts, lucide-react and uqr for QR codes.

```powershell
npm run dev -w apps/kasira-pos     # http://127.0.0.1:4421/weaveward-showcase/kasira-pos/
npm run check -w apps/kasira-pos
npm run build -w apps/kasira-pos
node scripts/qa.mjs kasira-pos
```

Screenshots for the portfolio use capture hooks: `window.kasiraReady` resolves once the demo data is saved and the app has rendered, `window.kasiraDemo("payment")` fills the register and opens the payment dialog, and `window.kasiraDemo("receipt")` completes a split-payment sale and shows the receipt.

## Photos

42 product photos come from Pexels, downloaded at 640 px with `scripts/fetch-pexels.mjs` into `src/assets/photos/`; ids and source pages are listed in `src/data/photo-credits.json`. Items without a photo get a designed tile in their category colour.
