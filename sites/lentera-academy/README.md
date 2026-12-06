# Lentera Academy

A Weaveward concept site for a fictional Indonesian online and hybrid academy. Lentera teaches working professionals and fresh graduates data analytics, UI/UX design, digital marketing, web development and product management through live cohorts (weekday evenings online, Saturdays online or in the Jakarta and Yogyakarta studios) and self-paced courses. Every person, course, price, review and learner story is fictional, and no enrolment or payment is processed.

Live demo: https://riandra4trend.github.io/weaveward-showcase/lentera-academy/

## Pages

| Path | What it does |
|---|---|
| `/` | Lantern hero with a course search, five tracks, upcoming cohorts with seats left, how learning works, learner stories, a pricing teaser and an FAQ |
| `/courses/` | Catalogue of 14 courses with filters (track, level, format, duration, price, schedule, hybrid city), search and sort, all synced to the URL; filters are a sidebar on laptops and a full-height sheet on phones and iPad |
| `/courses/<slug>/` | Outcome-led hero, who it is for, prerequisites, syllabus accordion by week, mentors, cohort picker with WIB times and seats left, tools, sample project, computed payment plans, reviews, FAQ and a sticky enrol bar on mobile |
| `/mentors/`, `/mentors/<slug>/` | Eight fictional mentors with profiles, office hours and the courses they teach |
| `/paths/` | Five learning paths with a course timeline, combined price, total weeks and hours |
| `/compare/` | Side-by-side comparison of up to three courses, fed by the Compare buttons on every course card |
| `/enroll/` | Three-step enrolment: course and cohort, learner details with inline validation, payment plan, promo code and method |
| `/enroll/confirmation/` | Reference, details, welcome checklist, an `.ics` file for the first live class and the demo notice |
| `/learn/` | Learner dashboard demo: progress ring, milestones, next live class and a lesson checklist |
| `/corporate/` | Team training formats, indicative prices and an enquiry form |
| `/blog/`, `/blog/<slug>/` | Three career articles by mentors |
| `/faq/` | Grouped questions with live search |

## Features and rules

- Prices are in rupiah. Live cohorts show an early-bird price until a date; instalments are computed in `src/lib/pricing.ts`: 3 months at 0% from Rp 1.000.000 and 6 months with a 4% service fee from Rp 3.000.000
- The promo code `LENTERA20` gives 20% off self-paced courses only; on a live cohort it is refused with a clear message
- The demo's "today" is `SITE.today` in `src/data/site.ts` (6 December 2026) so seats, deadlines and countdowns stay coherent
- Compare list, enrolments, the welcome checklist and lesson progress live in `localStorage`
- Career support is described plainly; the site makes no job or salary guarantee
- Illustrations (lantern, light rays, geometric characters, empty states) are inline SVG drawn for the brand; icons are one 24 px, 2 px stroke set in `src/lib/icons.ts`

## Search and AI discovery

- Every page uses `BaseLayout`, which renders `SeoHead` from `@showcase/seo` and one JSON-LD `@graph` with the `EducationalOrganization` (with both studios as `Place` locations) and a `WebSite` with a `SearchAction` pointing at `/courses/?q=`
- Course pages add `Course` with `provider`, `educationalLevel`, `timeRequired`, `offers`, `aggregateRating`, `review` and `hasCourseInstance`: each cohort is a `CourseInstance` with `courseMode`, a weekly `Schedule` in `Asia/Jakarta`, the studio or a `VirtualLocation`, instructors and seats. Self-paced courses carry an online `CourseInstance`
- The catalogue carries an `ItemList` of `Course` nodes; mentors are `Person` nodes; articles are `Article` with their author `Person`; FAQs are `FAQPage`; inner pages add `BreadcrumbList`. The full list per page is in `showcase.json`
- `/llms.txt` lists key facts (schedules, prices, instalments, promo rule, refunds, studios, contact) and links every public page; `/llms-full.txt` carries the full course, path, mentor, article and FAQ text, generated in `src/lib/discovery.ts` from the same data as the pages
- `/enroll/`, `/enroll/confirmation/` and `/learn/` are `noindex`, excluded from the sitemap (`PRIVATE_PAGES` in `astro.config.mjs`) and disallowed in `robots.txt`

## Stack

Astro 7 (static, `trailingSlash: "always"`), TypeScript strict, hand-written CSS with design tokens in `src/styles/global.css`, Astro Image for responsive WebP, `@astrojs/sitemap`, Sora and Inter from Fontsource, small vanilla TypeScript modules for interactivity.

## Photos

All photos come from Pexels and were downloaded with `scripts/fetch-pexels.mjs`; credits are recorded in `src/data/photo-credits.json`.

## Commands

```sh
npm run dev -w sites/lentera-academy     # http://127.0.0.1:4412/weaveward-showcase/lentera-academy/
npm run check -w sites/lentera-academy
npm run build -w sites/lentera-academy
node scripts/qa.mjs lentera-academy
```
