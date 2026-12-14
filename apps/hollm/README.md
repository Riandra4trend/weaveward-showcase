# HOLLM

HOLLM is a Weaveward concept app for a photocopier spare-parts store in Jakarta Selatan: drum OPC, cleaning blades, fuser film, heat and pressure rollers, developer, toner, pickup rollers, gears, thermistors and reconditioned machines for Canon, Fuji Xerox, Konica Minolta and Ricoh. It is two apps on one IndexedDB: a customer shopping app and a staff admin dashboard. An order paid in the shop appears in the admin straight away, and banner, category and rail changes made in the admin change the shop home live. Every person, product, price, order and review is fictional, and all data stays in the browser.

Live demo: https://riandra4trend.github.io/weaveward-showcase/hollm/ (shop) and https://riandra4trend.github.io/weaveward-showcase/hollm/#/admin (admin)

The interface implements the HOLLM Figma design file (30 phone screens, 12 admin screens and six design system pages). **The UI language is Indonesian, as in the Figma.** This deliberately overrides the repository's English copy rule for this one project; code, comments and this README stay in English.

## What it does

The demo opens signed in as the shopper Rina (the login form is prefilled with `rina.ayu@email.example`; any password of eight or more characters works) and, in the admin, as Dewi Santoso with the Admin role. Signing in as `gudang1@hollm.example` shows the Gudang role, which only sees the dashboard, orders and shipping.

On first load a seeded PRNG writes the data into IndexedDB: 64 parts and machines with compatible model lists, variants, prices in rupiah, stock, weight and dimensions; 41 customers; about 400 orders over 100 days (at least 120 in the last 30 days, 12 of them today); couriers JNE, J&T Express, SiCepat, AnterAja, GoSend and J&T Cargo; four staff accounts; homepage banners and rails; Rina's cart, wishlist, two addresses, notifications and six orders (one on the road, one waiting for a BCA transfer, four delivered). Dates are generated relative to the current time, so the story reads the same on any day; QA and captures pin the clock to Friday 8 January 2027, 14.00 WIB.

## Customer screens

| Route | Screen (Figma frame) |
|---|---|
| `#/splash`, `#/onboarding` | 1.1 Splash, 1.2 Onboarding (three slides) |
| `#/masuk`, `#/daftar`, `#/lupa-password` | 1.3 Login with simulated Google and Apple, 1.4 Register with validation, 1.5 Forgot password |
| `#/akun`, `#/akun/alamat`, `#/akun/alamat/:id`, `#/akun/password` | 1.6 Account and profile, 1.7 Address book, 1.8 Address form with an illustrated, draggable map pin (inline SVG, keyboard arrows move the pin), change password |
| `#/` | 2.1 Home: promo carousel, category row, product rails with title, subtitle and See all, reasons to buy, sample reviews, newsletter, WhatsApp button |
| `#/kategori`, `#/kategori/:id`, `#/produk` | 2.2 Categories by brand and machine series, 2.3 Product list with part-type chips; every filter and the sort order live in the URL |
| `#/kategori/:id?panel=filter` | 2.5 Filter and sort sheet: sort, part type, brand, compatible machine series, two-thumb price range, condition, stock and promo |
| `#/cari` | 2.4 Search with suggestions by machine model, history, popular searches and recently viewed; `&hasil=1` shows results |
| `#/produk/:id`, `#/produk/:id/galeri` | 2.6 Product detail with variants, compatibility, stock, weight and warranty; 2.7 Gallery with 1x to 3x zoom, drag to pan and thumbnails |
| `#/wishlist`, `#/keranjang` | 2.8 Wishlist, 3.1 Cart with selection and quantity steppers |
| `#/checkout`, `#/checkout/kurir`, `#/checkout/pembayaran` | 3.2 Checkout, 3.3 Courier choice, 3.4 Payment method |
| `#/bayar/:id`, `#/bayar/:id/berhasil` | 3.5 QRIS, 3.6 Virtual account, e-wallet and card payment, the expired state, 3.7 Payment success |
| `#/pesanan`, `#/pesanan/:id`, `#/pesanan/:id/lacak`, `#/pesanan/:id/invoice` | 4.1 My orders with status tabs, 4.2 Order detail, 4.3 Tracking timeline, 4.6 Printable invoice |
| `#/pesanan/:id?cs=1` | 4.7 WhatsApp customer service sheet with a prefilled, editable message (demo number +62 21 0800 4655) |
| `#/riwayat`, `#/notifikasi` | 4.4 History and buy again with reviews, 4.5 Notifications (transactions and promos) |

## Admin screens

| Route | Screen (Figma frame) |
|---|---|
| `#/admin/masuk` | A1 Admin login with Admin and Gudang roles |
| `#/admin` | A2 Dashboard: KPIs, live incoming orders, 7-day sales chart, low stock |
| `#/admin/produk`, `#/admin/produk/baru`, `#/admin/produk/:id` | A3 Products table with search and filters, A4 Add or edit product with validation |
| `#/admin/produk/import` | A5 Import from Shopee: CSV upload or the bundled sample, column mapping, validated preview, import into Dexie |
| `#/admin/pesanan`, `#/admin/pesanan/:id` | A6 Orders with status tabs and bulk actions, A7 Order detail with status changes and the log |
| `#/admin/pengiriman`, `#/admin/pengiriman/resi` | A8 Shipping: pickup batches by courier and manual resi, A9 Printable labels with Code 128 barcodes |
| `#/admin/laporan` | A10 Sales report: daily and monthly, date range, Recharts, CSV export |
| `#/admin/beranda` | A11 Homepage management: banners, category order and product rails that the shop reads live |
| `#/admin/pengguna` | A12 Users and access with the permissions matrix |

## Payment and shipping

Checkout turns the selected cart lines into an unpaid order, reserves stock and opens the payment page for the chosen method. QRIS shows an EMVCo-style payload with the amount and a CRC, drawn with `qrcode-generator` (the merchant ID is fictional), with a live 15-minute countdown. Virtual accounts (BCA, Mandiri, BNI, BRI) show a 16-digit number with copy buttons, a 24-hour countdown and step-by-step mobile banking, internet banking and ATM instructions per bank. GoPay, ShopeePay, DANA and OVO show the open-app or push step. Card payment validates the number with Luhn and the expiry date, then asks for a 3-D Secure OTP (the demo OTP is shown on screen). Every method has a clearly labelled "simulate payment" action that marks the order paid as a gateway webhook would; when a countdown runs out the order is cancelled and the stock returns. The confirmation says plainly that nothing was ordered or paid. Payment methods, banks and couriers appear as text labels only.

`src/lib/shipping.ts` is the one shipping module: it prices every courier by destination zone (Jakarta, Jabodetabek, Java, outside Java) and billable weight, decides which services reach the address (GoSend only in Jakarta before the 15.00 pickup, cargo for machines), computes delivery windows from the next pickup and generates resi numbers. Checkout, the seed, tracking, the admin shipping screen and the labels all use it.

## Design

- Tokens from the Figma colour styles in `src/index.css`: Sage, Sage Dark, Sage Light, Cream, Ivory, White, Sand, Line, Muted, Ink, Caramel, Caramel Light and Error, plus three text variants (Muted Ink, Caramel Ink, Error Ink) so small text passes WCAG AA on Ivory and White
- Text styles from the Figma: Cormorant Garamond for Display, H1 to H4 and the wordmark (18 percent tracking); Inter for Title Bar, Body, Price, Button, Label and Caption
- Radii of 2 px for buttons and inputs, 4 px for app cards, 6 px for admin cards and 17 px for chips; Lucide icons at 22 px with a 1.6 stroke, 1.9 and Sage when active
- Product images are the Figma's illustrations of each part type on the shared cream tile; the gallery shows five angles of the same illustration
- Phone (360 to 743 px): the Figma screens with the bottom tab bar and sticky action bars. iPad (744 to 1023 px): the same app chrome with wider grids, a filter sidebar beside a two-column catalogue and a right side cart sheet after adding to the cart. Laptop (1024 px and up): a full storefront with a promo bar, header search, category tabs, hero carousel, category row, product rails and footer, plus two-column product, cart, checkout and payment pages and an account side menu
- Admin: the Figma's 248 px sage sidebar on laptops, an icon rail or drawer on iPad, and on phones a top bar with a drawer and tables turned into cards
- Native `<dialog>` for every sheet, drawer and modal (focus trapped, Escape closes, focus returns), visible focus rings, labelled fields with inline errors and `prefers-reduced-motion` honoured

## Search and AI discovery

HOLLM is a signed-in business app, so it is deliberately not indexed: `index.html` carries `noindex, nofollow`, there is no sitemap, `llms.txt` or JSON-LD, and the showcase manifest lists no JSON-LD types for its screens.

## Stack

React 19, Vite 8, TypeScript (strict), Tailwind CSS 4 with theme tokens in `src/index.css`, React Router 7 with `createHashRouter`, Dexie with `dexie-react-hooks` for live IndexedDB queries, Recharts, lucide-react, qrcode-generator and Fontsource (Cormorant Garamond Variable, Inter Variable).

```powershell
npm run dev -w apps/hollm     # http://127.0.0.1:4426/weaveward-showcase/hollm/
npm run check -w apps/hollm
npm run build -w apps/hollm
node scripts/qa.mjs hollm
```

Screenshots use capture hooks: `window.hollmReady` resolves once the demo data is saved and the app has rendered, and `window.hollmDemo(kind)` places an order from the cart and opens a payment state (`"qris"`, `"va"`, `"ewallet"`, `"card"`, `"expired"` or `"success"`).

## Photos and illustrations

The four photos (workshop parts, the inside of a printer, a copier on a cabinet and a paper path close-up) and the ten product illustrations come from the HOLLM Figma design file, exported into `src/assets/photos/` and `src/assets/products/`. The street map behind the address pin, the QR codes and the shipping label barcodes are drawn as inline SVG.
