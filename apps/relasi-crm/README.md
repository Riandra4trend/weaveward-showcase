# Relasi CRM

Relasi is a Weaveward concept app: a CRM for B2B sales teams in Indonesia. The demo tenant is Nusantara Cloud Solutions, a fictional IT services company in Jakarta that sells cloud ERP, HRIS, security, SD-WAN, backup and support contracts through eight account executives in two teams (Jakarta and Surabaya). Every company, person, deal and price is fictional, and all data stays in the browser.

Live demo: https://riandra4trend.github.io/weaveward-showcase/relasi-crm/

## What it does

The app opens straight into a signed-in demo session as Rina Kusumawardani, Head of Sales. The user menu (top right) switches the session to Hendra Gunawan (Admin) or Andi Pratama (Sales rep). A rep only sees their own deals, leads and activities; only an admin can manage users; reps cannot edit the pipeline or scoring rules (Settings, Roles shows the full matrix).

On first load a seeded PRNG (Mulberry32) generates the tenant into IndexedDB behind a short preparing screen: 150 companies, 400 contacts, 220 deals spread across the seven stages with realistic stage histories, 120 leads, 1,500 calls, meetings, emails, notes and tasks over the last six months, 15 products (licences, implementation, support and training) and quarterly quotas. Dates are relative to the day you open it, so the dashboard always has something due today. Settings, Data has Reset demo data.

## Screens

| Route | Screen |
|---|---|
| `#/` | Dashboard: weighted forecast for the quarter against target, win rate, average deal size and sales cycle against last quarter, the quarter forecast bar (won, commit, best case, pipeline), pipeline value by stage, activities due today, team leaderboard with quota attainment and the recent activity feed |
| `#/leads` | Leads with source (Website, Referral, Event, WhatsApp, LinkedIn), status, rule-based score, owner, search and filters, bulk assign, status change and delete, and CSV import parsed in the browser with column mapping, validation and a sample file |
| `#/leads/:id` | Lead detail: score breakdown, BANT qualification, enquiry details, timeline, logging, and Convert, which creates or reuses the company, creates the contact and the deal, and moves the lead's history onto them |
| `#/deals` | Pipeline Kanban (New, Qualified, Discovery, Proposal, Negotiation, Won, Lost) with dnd-kit drag and drop for mouse, touch and keyboard, stage totals and weighted values, filters (owner, team, close date, value), cards with company, value, close date, next activity and a stale flag, a lost-reason dialog, a win dialog, Undo, and a sortable list view. Phones get stage tabs and a card list |
| `#/deals/:id` | Deal detail: stage progress, line items with quantity, discount, PPN 11 percent and totals, contacts involved, tasks, the activity timeline with stage changes, a log-activity form and an email composer with templates and variables (sending only logs the email; nothing is sent) |
| `#/contacts`, `#/contacts/:id` | Contact directory with search, tag, industry, city, owner and recency filters and CSV export; detail with tags, related deals and timeline |
| `#/companies`, `#/companies/:id` | Accounts with industry, city, size band, open pipeline and won revenue; detail with KPIs, deals, contacts and the full account timeline |
| `#/activities` | Week and month calendar (an agenda on phones) and a task list grouped by Overdue, Today, Tomorrow, This week and Later with completion and Undo |
| `#/reports` | Funnel conversion by stage, win and loss reasons, sales cycle length, activities per rep, forecast by month (won, commit, best case, pipeline), revenue by product and by industry, each exportable to CSV |
| `#/settings` | Pipeline stages editor (rename, reorder with drag and drop or buttons, probability, colour), users and teams with quotas, roles and permissions, lead scoring rules with a live preview, appearance and Reset demo data |

Global: the command palette (Ctrl or Cmd + K, or `/`) searches deals, companies, contacts and leads and runs quick actions (new deal, new lead, log activity, import leads, switch theme or role); the New menu; notifications; light and dark themes.

## How the data stays consistent

Every write goes through `src/db/actions.ts`. `moveDealStage` records the stage history and sets or clears `closedAt`, the close date and the win or lost reason; `setDealItems` keeps the deal value equal to the net of its line items; `logActivity` and `setActivityDone` update the deal's last activity (which drives the stale flag), the contact's last contact date and the lead's last touch (which feeds lead scoring); `convertLead` runs in one transaction. Screens read everything through `dexie-react-hooks` live queries and compute their figures with the shared functions in `src/lib/metrics.ts`, so moving a deal, converting a lead or logging a call changes the dashboard, the reports, the pipeline and every timeline at once.

## Design

- Geist Variable throughout with tabular figures for every amount; fluid title and metric sizes with `clamp()`
- White surfaces on a slate canvas, indigo 600 (#4F46E5) primary, slate greys for text, 1 px borders, three elevation levels and radii of 6, 8, 12 and 16 px
- Colour-coded stages (slate, sky, violet, amber, orange, emerald, rose) used consistently on the board, badges, charts and the stage editor; initials avatars with fixed tones per person
- Motion of 150 to 400 ms on a soft ease-out (dialogs, sheets, toasts, drag overlay); `prefers-reduced-motion` turns it off
- Laptop: full sidebar with the quarter forecast card. iPad: a 72 px icon rail, the Kanban scrolls horizontally inside its own container. Phone: a bottom bar with a central New deal button plus a drawer, stage tabs instead of the board, card lists instead of tables, bottom-sheet dialogs and sticky actions on detail pages
- WCAG 2.2 AA: native modal dialogs (focus trapped, Escape closes, focus returns), ARIA tabs and menus with arrow keys, keyboard drag and drop with announcements, labelled fields with specific error messages, chart summaries for screen readers

## Search and AI discovery

The app is a signed-in tool, so `index.html` carries `noindex, nofollow` and there is no JSON-LD, `llms.txt` or sitemap; the pages in `showcase.json` list no JSON-LD types.

## Stack

React 19, Vite 8, TypeScript (strict), Tailwind CSS 4, React Router 7 with `createHashRouter`, Dexie with `dexie-react-hooks`, recharts, @dnd-kit/core and @dnd-kit/sortable, lucide-react and Geist from Fontsource. Every screen is a lazily loaded route chunk.

## Photos

None. The app uses initials avatars, generated company monograms and inline SVG icons only.

## Commands

```bash
npm run dev -w apps/relasi-crm     # http://127.0.0.1:4422/weaveward-showcase/relasi-crm/
npm run check -w apps/relasi-crm
npm run build -w apps/relasi-crm
node scripts/qa.mjs relasi-crm
```
