# Niaga Sales ERP

An order-to-cash ERP for Indonesian distributors and wholesalers, built by Weaveward as a portfolio concept. It runs a fictional FMCG distributor, **PT Sinar Niaga Distribusi**, with distribution centres in Cikarang (Bekasi) and Sidoarjo (East Java), 302 SKUs across beverages, snacks, household and personal care, 180 B2B customers (minimarkets, grocery stores, horeca, wholesalers and sub-distributors) and 12 salespeople in four territories.

The app opens straight into a signed-in demo session as the Sales Director. Every company, person, product, price and document is fictional, and all data stays in the browser.

Live demo: https://riandra4trend.github.io/weaveward-showcase/niaga-erp/

## Screens

All routes are hash routes (GitHub Pages has no rewrites).

| Route | Screen |
|---|---|
| `#/` | Dashboard: revenue month to date against target with a pace line, gross margin, order-to-cash pipeline, sales by territory, AR aging chart, orders by status, top customers, top SKUs, overdue invoices |
| `#/quotations`, `#/quotations/:id`, `#/quotations/new`, `#/quotations/:id/edit` | Quotations list and detail, and the quotation editor (customer price list, cartons or pieces, line and order discounts, PPN 11%, validity) |
| `#/orders`, `#/orders/:id`, `#/orders/new` | Sales orders with credit check, credit hold and discount approval, stock availability per warehouse, partial delivery and backorders |
| `#/deliveries`, `#/deliveries/:id` | Pick, pack, dispatch with driver and vehicle, proof of delivery |
| `#/invoices`, `#/invoices/:id` | Invoices from delivered quantities, sample tax invoice numbers, due dates from payment terms |
| `#/payments`, `#/payments/:id`, `#/payments/new` | Bank transfer and virtual account receipts, allocation to invoices, AR aging strip |
| `#/returns`, `#/returns/:id`, `#/returns/new` | Return requests, goods receipt with restock or write-off, credit notes |
| `#/customers`, `#/customers/:id` | Credit limit and usage, AR aging, open invoices, statement of account, contacts |
| `#/products`, `#/products/:id` | Price lists by customer group, units of measure, stock and lots by warehouse, monthly units sold |
| `#/inventory`, `#/inventory/transfers`, `#/inventory/reorder` | Stock on hand, reserved and available, transfers between DCs, reorder suggestions |
| `#/targets` | Targets against achievement per salesperson and territory, pace and commission estimate |
| `#/reports`, `#/reports/margin`, `#/reports/aging` | Sales by period, customer, product, salesperson, territory and category; margin analysis; AR aging; CSV export |
| `#/settings/...` | Company profile, numbering and tax, approval rules, users and roles, Reset demo data |

Print views (A4 with print CSS): `#/quotations/:id/print`, `#/deliveries/:id/pick-list`, `#/deliveries/:id/print` (surat jalan), `#/invoices/:id/print`, `#/customers/:id/statement`.

## The order-to-cash flow

1. **Quotation**: lines priced from the customer group's price list (retail, wholesale or horeca), carton or piece units with conversion, line and order discounts, PPN 11%, validity date, print view. Convert to an order in one click
2. **Sales order**: the credit check adds outstanding receivables, uninvoiced open orders and the new order and compares them with the credit limit; over the limit the order goes on **credit hold** until Finance or the Sales Director releases it. A discount above the threshold (10% by default) needs the Sales Director. Confirmed orders reserve stock in their warehouse; anything short stays on **backorder**, and transfers or re-checks allocate new stock oldest order first
3. **Delivery**: a pick list with first-expiry-first-out lots, packing, dispatch with driver and vehicle (stock leaves the shelf lot by lot), a printable surat jalan and proof of delivery
4. **Invoice**: posted by Finance from delivered, uninvoiced quantities, with a tax invoice number from the clearly fictional `TX-DEMO` series and a due date from the payment terms (COD, NET 14, NET 30)
5. **Payment**: full or partial, by bank transfer or virtual account, allocated to invoices oldest first or by hand; unallocated money stays on account
6. **Returns**: request, approval, goods receipt (restock or write-off) and a credit note that reduces the invoice balance, receivables and recognised revenue

Every step runs in one IndexedDB transaction, so stock, reservations, credit usage, receivables, AR aging, targets and the dashboard always agree. Revenue is recognised at invoice (the tax base, less credit notes), which is also what targets and commissions are measured on.

## Roles

The user menu switches between four demo users: Sales Director (approves discounts and credit holds), Admin (warehouse and settings), Finance (posts invoices, payments and credit notes, releases credit holds) and a Salesperson (sees only their own customers and documents). When a role cannot perform a step, the app explains who can and offers to switch.

## Data

`src/db/generate.ts` builds the tenant deterministically from a seeded PRNG on first load: 302 SKUs with case and piece units, stock and lots in both warehouses, 180 customers with contacts, credit limits and terms, about 2,800 documents from 3 August to 15 December 2026 across every stage (quotations, orders, deliveries, invoices, payments, returns, transfers), and monthly targets for every salesperson. The demo clock is fixed at Tuesday 15 December 2026 so aging and month-to-date figures read the same for every visitor. Generation takes well under a second; the app renders from the generated data while it is written to IndexedDB. Settings, Demo data has **Reset demo data**.

## Search and AI discovery

This is a client-side business app behind a demo session, so it is deliberately not indexed: `index.html` carries `noindex, nofollow`, and there is no JSON-LD, sitemap or `llms.txt`. The manifest lists every captured screen with empty `jsonLd` arrays.

## Design

IBM Plex Sans with tabular figures for every number; deep blue `#1E3A8A` for primary actions, teal `#0F766E` for success, amber `#B45309` for holds and red for overdue; cool neutral greys on a `#F3F5F9` canvas. Tokens (fluid type with `clamp()`, 4 px spacing, radii, elevation, motion between 150 and 400 ms) live in `src/index.css`.

- Laptop: full sidebar, dense tables with sticky headers, and a split view with the list beside the open document
- iPad: the sidebar becomes an icon rail; list and detail stack as separate screens
- Phone: bottom bar and drawer, documents as cards, and document detail in one column with sticky actions (Approve, Deliver, Invoice, Record payment)

## Stack

React 19, Vite 8, TypeScript (strict), Tailwind CSS 4, React Router 7 with `createHashRouter`, Dexie with `dexie-react-hooks`, recharts, lucide-react, IBM Plex Sans from Fontsource. No photos are used; the logo and icons are inline SVG.

## Commands

```sh
npm run dev -w apps/niaga-erp     # http://127.0.0.1:4423
npm run check -w apps/niaga-erp   # tsc --noEmit
npm run build -w apps/niaga-erp   # dist/
node scripts/qa.mjs niaga-erp     # QA at laptop, iPad and phone sizes
```
