# LEAP CPD Training Hub

> **🌐 Live site:** https://leap-cpd-hub.vercel.app
>
> **💻 Repository:** https://github.com/femisowems/leap-cpd-hub
>
> **⚖️ LEAP Canada:** https://www.leaplegalsoftware.com/

| | Link |
|---|---|
| Live site | [leap-cpd-hub.vercel.app](https://leap-cpd-hub.vercel.app) |
| GitHub repo | [github.com/femisowems/leap-cpd-hub](https://github.com/femisowems/leap-cpd-hub) |
| LEAP Canada | [leaplegalsoftware.com](https://www.leaplegalsoftware.com/) |
| Vercel project | [vercel.com/ssowemims-projects/leap-cpd-hub](https://vercel.com/ssowemims-projects/leap-cpd-hub) |

A CPD training hub for [LEAP Canada](https://www.leaplegalsoftware.com/):
course catalogue, registration flow, hours tracking, certificates and
marketing email templates — a product LEAP Marketing can run campaigns from.

**The idea in one line:** LEAP's Initial Training Program is already approved
by the Law Society of Ontario for 3 Professionalism Hours (per
leaplegalsoftware.com/ca). A hub around it — catalogue, registration, My Hours,
certificates — turns mandatory CPD training into a lead generator: every
registrant is a scored, segmented prospect for Marketing.

## What's here

- **Landing page** — hero (“Work smarter, not harder. Your CPD hours,
  handled.”), LSO-approved trust badge, benefits, featured Initial
  Training Program, how-it-works, Email me more details CTA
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
  Initial Training is open”) in a preview modal with an email field;
  sending posts to `/api/send-email` (SendGrid, see Email sending setup),
  with a `mailto:` preview fallback when no SendGrid key is configured

## Architecture

Next.js (App Router) + TypeScript + Tailwind CSS. Accessible by default:
semantic landmarks, labelled controls, `aria-pressed`/`aria-current`,
progress bars with ARIA values, visible focus rings.

Course content lives behind one abstraction, `fetchCourses()` in
[`lib/courses.ts`](lib/courses.ts), queried server-side on every
revalidation and shaped like a WPGraphQL response from headless
WordPress. Out of the box (no endpoint) it serves bundled demo data.

## Setup: headless WordPress (local + production)

Course content is managed in WordPress and read by this Next.js frontend
over WPGraphQL. Marketing edits courses in wp-admin; the frontend picks
changes up on its next revalidation (every 60 seconds, ISR) — no code
change or redeploy needed for content edits.

The page is a server component (`app/page.tsx`) that calls
`fetchCourses()` (`lib/courses.ts`) and passes courses to the client hub
(`app/hub-client.tsx`) — landing featured program, catalogue,
registration and My Hours all consume the same fetched list.

### What WordPress needs (either environment)

- **Plugins:** WPGraphQL, Advanced Custom Fields (ACF),
  WPGraphQL for ACF, and Custom Post Type UI.
- **Mu-plugin:** `wp-content/mu-plugins/leap-cpd-headless.php` registers
  the `Course` custom post type (GraphQL names `course` / `courses`) and
  the ACF field group exposed to GraphQL as `courseFields`. Because the
  field group is registered in code, it does **not** appear under
  ACF → Field Groups in wp-admin — that is expected.
- **Course fields:** title and excerpt (description) are the post title /
  excerpt; ACF fields are `hours`, `professionalismHours`, `format`
  (`live` / `on-demand`), `date`, `practiceArea`, and `flagship`
  (the flagship course is featured first).
- **Permalinks:** Settings → Permalinks → **Post name**
  (`/%postname%/`), so `/graphql` resolves.
- **GraphQL:** endpoint is `/graphql` on the WordPress host; public
  (logged-out) queries must be allowed (GraphQL → Settings →
  "Only allow logged-in users" unchecked).

Verify any WordPress install before wiring the frontend:

```bash
curl -s https://cms.example.com/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ courses(first:50){ nodes { slug title courseFields { hours professionalismHours format date practiceArea flagship } } } }"}'
```

It should return the published courses as JSON. If it errors on
`courseFields`, the mu-plugin is missing or not loading.

### Option A — Local headless WordPress (LocalWP)

Fastest path is the prepared LocalWP import zip
(`leap-cpd-hub-local-import.zip`), which contains a complete site:
WordPress + the four plugins above + the mu-plugin + 6 seeded published
courses. Its structure is a standard Local export:

```
leap-cpd-hub-local-import.zip
├── HEADLESS-SETUP.md      # setup notes (read first)
├── app/
│   ├── public/            # WordPress files (wp-config.php, wp-content/…)
│   └── sql/local.sql      # database with the 6 courses
├── conf/                  # Local server config
├── logs/
└── local-site.json
```

1. In [Local](https://localwp.com), drag the zip onto the window
   (or File → Import) and import it as a **new site** — do not reuse an
   existing empty/headless shell site (a site with no `wp-config.php`
   will 502). Accept the defaults and start the site.
2. Open **WP Admin** and confirm **Courses** in the sidebar lists the
   6 published courses. (Faust.js may be offered/installed by Local's
   headless tooling — it is not used by this frontend and needs no
   configuration; skip any Faust secret-key prompts.)
3. Note the GraphQL endpoint. With Local's headless routing, wp-admin
   often opens on a localhost port, e.g. `http://localhost:10175`, and
   the endpoint is that origin + `/graphql`. **The port varies per
   machine/site** — use the exact host:port wp-admin opened on. (The
   `.local` domain form, e.g. `http://leap-prep-interview.local/graphql`,
   only works if that domain actually serves WordPress on your machine;
   if curl to it returns 405/502, use the localhost:port form.)
4. In this repo, create `.env.local` in the project root (next to
   `package.json`; it is gitignored) with exactly one line:

   ```bash
   NEXT_PUBLIC_WPGRAPHQL_ENDPOINT=http://localhost:10175/graphql
   ```

   No quotes, no spaces, and **no literal `\n` at the end** — the file
   must contain the variable itself, not a shell command that writes it.
   A trailing `\n` becomes part of the URL, the fetch fails, and the
   site silently serves demo data (see Fallback below).
5. Restart the frontend so it re-reads env vars, clearing the cache if
   the old page sticks:

   ```bash
   npm install
   rm -rf .next
   npm run dev    # http://localhost:3000
   ```

6. Prove it is really WordPress, not demo data (they look identical):
   rename a course in wp-admin → Courses, wait ~60 seconds, refresh
   localhost:3000 — the new title should appear. Rename it back the
   same way.

No import zip? Create a Local site manually, install the four plugins,
add the mu-plugin to `wp-content/mu-plugins/`, set permalinks to
Post name, and create the courses under Courses → Add New, filling the
ACF fields listed above.

### Option B — Production hosted WordPress (for the live site)

Vercel cannot reach a laptop, so the live site needs WordPress hosted
on a public URL — typically a dedicated subdomain that only serves as
the CMS, e.g. `cms.example.com` (visitors never see it; they see the
Next.js frontend).

1. Create the subdomain (e.g. `cms.example.com`) with your host/DNS and
   install WordPress there over HTTPS.
2. Install and activate the four plugins: WPGraphQL, ACF,
   WPGraphQL for ACF, Custom Post Type UI.
3. Add `leap-cpd-headless.php` to `wp-content/mu-plugins/`.
4. Set permalinks to Post name; confirm GraphQL allows logged-out
   queries.
5. Import/create the courses (Courses → Add New, or migrate the Local
   site's content) and publish them. Set Settings → Reading to a static
   page if you want the CMS root to show a simple landing page instead
   of a blog index — optional for headless use.
6. Verify with the curl command above against
   `https://cms.example.com/graphql`.
7. In Vercel → this project → Settings → Environment Variables
   (Production), set:

   ```bash
   NEXT_PUBLIC_WPGRAPHQL_ENDPOINT=https://cms.example.com/graphql
   SENDGRID_API_KEY=SG.…   # see Email sending below
   ```

8. Redeploy (env changes do not apply to existing deployments):
   Deployments → ⋯ → Redeploy, or push a commit to `main` — the Vercel
   project is Git-linked, so merges to `main` auto-deploy.
9. Verify https://leap-cpd-hub.vercel.app shows the WordPress courses,
   then edit a course title in the hosted wp-admin and confirm the live
   site follows within ~60 seconds.

Local and production can run side by side: `.env.local` points local
dev at LocalWP, the Vercel env var points production at the hosted CMS.
Vercel holds one endpoint value per environment, so a temporary Local
**Live Link**/tunnel URL can be used for a short demo, but it dies when
the laptop sleeps — hosted WordPress is the durable setup.

### Demo-data fallback (by design)

With the endpoint unset, unreachable, timing out (8s), erroring, or
returning no courses, `fetchCourses()` serves the bundled demo courses
in `lib/courses.ts` instead of failing. The site therefore always
renders — but it also means a wrong endpoint looks like "nothing
changed". When debugging, check in this order: (1) `.env.local` /
Vercel env contains exactly the endpoint line (no `\n`, no quotes);
(2) the curl test above returns courses from that exact URL;
(3) the dev server was restarted after env changes (`rm -rf .next`
if a stale page persists). Unsetting the endpoint in Vercel switches
the live site back to demo data — a safe rollback.

### How Marketing edits courses

1. Log in to wp-admin (hosted CMS for production, LocalWP for local).
2. **Courses** → click a course → edit title, excerpt (description),
   and the ACF fields (hours, professionalism hours, format, date,
   practice area, flagship) → **Update**. New course: Courses →
   Add New, fill the same fields, **Publish**.
3. Wait ~60 seconds and refresh the frontend — no deploy needed.
   Unpublishing (draft) removes a course from the site on the next
   revalidation.

Layout, copy outside courses, and email templates are code changes in
this repo, not wp-admin edits.

### Email sending setup

Real sending is wired in: `POST /api/send-email` sends the invite and
registration-confirmation React Email templates through SendGrid (see
"Email templates" below for detail). To enable it in any environment:

1. In SendGrid, authenticate the sending domain (DKIM/SPF DNS records)
   and verify the sender identity.
2. Create a SendGrid API key with **Mail Send** permission only.
3. Set it as a server-only env var — `SENDGRID_API_KEY` in Vercel
   (Production) and/or `.env.local` for local testing. Never prefix it
   with `NEXT_PUBLIC_` and never commit it.
4. Redeploy / restart so the env var is picked up.

Until the key is set, the route returns `503 not_configured` and the UI
falls back to the mailto preview, so the site works either way.

### Deployment (Vercel)

Production is live at **https://leap-cpd-hub.vercel.app** and the
Vercel project is Git-linked to this repository: merges/pushes to
`main` auto-deploy to production. Environment variables
(`NEXT_PUBLIC_WPGRAPHQL_ENDPOINT`, `SENDGRID_API_KEY`) are managed in
Vercel → Settings → Environment Variables; after changing them,
redeploy for the change to take effect.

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

## Email templates (React Email)

The invite and post-signup confirmation are production templates built with
[React Email](https://react.email) — custom code, version-controlled with
the site, rather than a WordPress email plugin. Rationale: pixel-level
control of the LEAP navy `#112B65` / orange `#F06E20` design, typed props
for merge fields, and one codebase for site + email. (The trade-off: copy
changes are a code change and deploy, not a marketer self-serve edit.)

- `emails/cpd-invite.tsx` — marketing invite. Subject:
  “Earn your 3 Professionalism Hours — LEAP Initial Training is open”
- `emails/registration-confirmation.tsx` — post-signup confirmation with
  View in My Hours + Email me more details actions
- `emails/_shared.tsx` — shared LEAP chrome (header, footer, badges,
  buttons, details card)
- `emails/dist/invite.html`, `emails/dist/confirmation.html` — rendered,
  send-ready static HTML (regenerate after any template change)

Email constraints are handled in the templates: table-based layout for
Outlook on Windows, all styles inline, system font stack, live-text logo
(reads perfectly with images blocked; swap in a hosted logo with alt text
once assets are on a CDN), preview text, and dark-mode meta tags.

```bash
npm run email:dev     # preview + hot reload at http://localhost:3001
npm run email:export  # render emails/dist/*.html via @react-email/render
```

### Sending via SendGrid (wired in)

`POST /api/send-email` sends both templates for real through SendGrid:
the “✉ Email me more details” modal posts `{ type: "invite", email }` and
registration posts `{ type: "confirmation", email, name, courseTitle,
date, hours }`. The route validates the address, rate-limits per IP and
recipient (5 per 10 minutes), renders the React Email template server-side
(HTML + plain text), and sends from the verified sender
`LEAP Canada <femi@starterdev.com>` (starterdev.com is
domain-authenticated in SendGrid, so DKIM/SPF align).

To enable it, set the server-only env var (never `NEXT_PUBLIC_`):

```bash
# Vercel → leap-cpd-hub → Settings → Environment Variables (Production)
SENDGRID_API_KEY=SG.…
```

Then redeploy. **Until the var is set, the route returns
`503 not_configured` and the UI falls back to the mailto preview** — the
site behaves exactly as before, so deploying this code first is safe.

### Sending via SES (alternative)

1. Verify the sending domain in Amazon SES and publish **DKIM** (SES
   CNAMEs), **SPF**, and a **DMARC** policy in DNS — without these, mail
   lands in spam regardless of template quality.
2. Send the rendered HTML with the subject exported from each template
   module, passing merge fields (`firstName`, `sessionDate`,
   `registrationId`, …) as props at render time.
3. **CASL (Canada):** every commercial message needs sender identification
   (in the footer), a working unsubscribe, and consent on file. Replace
   the footer `#` links with the ESP's unsubscribe/preferences merge tags
   before sending; confirmation/reminder messages for a registration the
   recipient requested are transactional, campaign invites are not.
4. Before a campaign send, screenshot-test across Gmail, Outlook
   (Windows + web), and Apple Mail with Litmus or Email on Acid — that's
   how the rendered design is guaranteed to match the mockup everywhere.
