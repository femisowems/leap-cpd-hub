# LEAP CPD Training Hub

A CPD training hub for [LEAP Canada](https://www.leaplegalsoftware.com/):
course catalogue, registration flow, hours tracking, certificates and
marketing email templates — a product LEAP Marketing can run campaigns from.

**The idea in one line:** LEAP's Initial Training Program is already approved
by the Law Society of Ontario for 3 Professionalism Hours (per
leaplegalsoftware.com/ca). A hub around it — catalogue, registration, My Hours,
certificates — turns mandatory CPD training into a lead generator: every
registrant is a scored, segmented prospect for Marketing.

## What's here

- **Catalogue** — flagship Initial Training Program plus five courses,
  with Live / On-demand / Professionalism-hours filters
- **Registration** — name, work email, firm, optional LSO number.
  Confirmation and reminder emails follow automatically
- **My Hours** — progress toward Ontario's 12-hour CPD target (3 professionalism),
  upcoming registrations, simulate-completion, certificate download
- **About this idea** — rationale, measurement plan (GA4/GTM), 30-second script
- **Email Templates** — marketing invite + post-signup confirmation in LEAP
  navy `#112B65` / orange `#F06E20`. Every “✉ Email me more details” button
  (hero, course cards, registration success, templates view) opens the
  marketing invite template (“Earn your 3 Professionalism Hours — LEAP
  Initial Training is open”) in a preview modal; “Send this to my inbox”
  composes it via `mailto:` (prefilled subject + full template text) in the
  visitor's own mail app, addressed to themselves

## Architecture

Next.js (App Router) + TypeScript + Tailwind CSS. Accessible by default:
semantic landmarks, labelled controls, `aria-pressed`/`aria-current`,
progress bars with ARIA values, visible focus rings.

Course content lives behind one abstraction, `fetchCourses()` in
[`lib/courses.ts`](lib/courses.ts), and is shaped like a WPGraphQL response
from headless WordPress. Out of the box it serves bundled course data.

## Pointing it at headless WordPress (Local)

1. In Local, create a site from the WP Engine Headless Platform blueprint
   (installs WPGraphQL + Faust) — or any WordPress with WPGraphQL + ACF.
2. Create a `Course` custom post type with ACF fields: `hours`,
   `professionalismHours`, `format`, `date`, `practiceArea`, `flagship`,
   exposed to GraphQL.
3. Copy `.env.example` to `.env.local` and set
   `NEXT_PUBLIC_WPGRAPHQL_ENDPOINT=http://your-site.local/graphql`.
4. Restart. `fetchCourses()` now queries WordPress; if the endpoint is
   unreachable or empty it falls back to bundled course data. No other file changes.

The same pattern works with Sanity (GROQ instead of GraphQL) — only
`lib/courses.ts` changes.

## Run it

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build
```

## Content notes

Course dates shown are illustrative; the Initial Training Program's LSO
approval (3 Professionalism Hours) is as stated on leaplegalsoftware.com/ca.
Seeded My Hours data illustrates the tracking experience.
