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
  Initial Training is open”) in a preview modal; “Send this to my inbox”
  composes it via `mailto:` (prefilled subject + full template text) in the
  visitor's own mail app, addressed to themselves

## Architecture

Next.js (App Router) + TypeScript + Tailwind CSS. Accessible by default:
semantic landmarks, labelled controls, `aria-pressed`/`aria-current`,
progress bars with ARIA values, visible focus rings.

Course content lives behind one abstraction, `fetchCourses()` in
[`lib/courses.ts`](lib/courses.ts), queried server-side on every
revalidation and shaped like a WPGraphQL response from headless
WordPress. Out of the box (no endpoint) it serves bundled demo data.

## Pointing it at headless WordPress (Local)

The page is a server component (`app/page.tsx`) that calls
`fetchCourses()` and passes courses to the client hub
(`app/hub-client.tsx`) — landing featured program, catalogue,
registration and My Hours all consume the same fetched list. Content
revalidates every 60 seconds (ISR), so WordPress edits appear within
a minute, no redeploy needed.

1. In Local, create a site from the WP Engine Headless Platform blueprint
   (installs WPGraphQL + Faust) — or any WordPress with WPGraphQL + ACF.
   The prepared import zip already has WPGraphQL, ACF, WPGraphQL for ACF,
   Custom Post Type UI, the `Course` post type + `courseFields` ACF group
   (mu-plugin) and the 6 seeded courses.
2. Course ACF fields: `hours`, `professionalismHours`, `format`
   (`live`/`on-demand`), `date`, `practiceArea`, `flagship`, exposed to
   GraphQL as `courseFields`. Description is the post excerpt.
3. Copy `.env.example` to `.env.local` and set the endpoint, e.g.
   `NEXT_PUBLIC_WPGRAPHQL_ENDPOINT=http://leap-prep-interview.local/graphql`
4. Restart `npm run dev`. Edit a course in wp-admin → Courses and it
   shows on the site after the next revalidation.

**Fallback behaviour (live site safety):** with the endpoint unset,
unreachable, timing out (8s), or returning no courses, the site serves
the bundled demo courses in `lib/courses.ts`. Production on Vercel runs
with no endpoint set, so it always renders the demo catalogue — setting
the env var in Vercel to a Local **Live Link**/tunnel URL (or hosted
WordPress) switches the live site to WordPress content; unsetting it
switches back.

The same pattern works with Sanity (GROQ instead of GraphQL) — only
`lib/courses.ts` changes.

## Deployment (Vercel)

Production is live at **https://leap-cpd-hub.vercel.app**.

The Vercel project is not yet connected to this GitHub repository, so
pushes do not auto-deploy. To connect it (one-time, ~1 minute — the
Vercel GitHub integration is already installed under the `femisowems`
account):

1. Go to https://vercel.com/ssowemims-projects/leap-cpd-hub/settings/git
2. Under **Connected Git Repository**, click **Connect Git Repository**
3. Choose **GitHub** → select **`femisowems/leap-cpd-hub`**
   (if the repo doesn't appear, click "Adjust GitHub App Permissions" and
   grant the Vercel GitHub App access to that repo under the `femisowems`
   account, then return)
4. Production branch: `main` → **Connect**

After that, every push to `main` auto-deploys to production. Until then,
deploys are done manually; README-only changes don't require a redeploy.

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
