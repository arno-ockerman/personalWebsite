# Architecture

## Stack
- Next.js 14 (App Router), React 18, TypeScript (strict), Tailwind CSS 3, React Hook Form; npm as package manager. Kept as is: this is an existing, deployed site.
- Storage: Supabase (Postgres) through the service-role client on the server only.
- Hosting: Vercel, with Vercel Analytics and Speed Insights.
- Tests: Vitest (added in Phase 1), `*.test.ts` beside the code.

## How it runs
- Install: `npm ci`
- Develop: `npm run dev` (Next.js dev server on port 3000)
- Start (production mode): `npm run build` then `npm run start`, reading the port from `PORT` (default 3000)
- Health: `GET /health` answers `200 ok` once the app is ready (added in Phase 1)
- Test everything: `npm run check` runs `tsc --noEmit`, `next lint` and `vitest run`. CI runs exactly this. (Added in Phase 1.)
- The bet's command: `npm run stats` (added in Phase 1)

## Shape (what exists today)
- `app/`: App Router pages, in Dutch: home (`page.tsx`), `mijn-verhaal`, `aanbod`, `transformaties`, `macros`, `mealplanner`, `contact`; `challenge` redirects to the external challenge site.
- `app/api/`: server routes. `contact` saves contact requests; `mealplanner/generate` builds a plan; `mealplanner/pdf` renders it; `mealplanner/subscribe` saves a meal-planner lead (upsert on email) and soft-updates a `clients` CRM table; `macros/save`.
- `components/`: shared UI (header, footer, button, cards, section title) plus the contact form, macro calculator and meal-planner flow.
- `lib/mealplanner/`: deterministic 7-day meal-plan generation, recipes, PDF rendering. `lib/supabase/server.ts`: the server-side Supabase client. `lib/instagram/`: optional Instagram feed.
- Owner names, the program name, the challenge URL and the couple photo live in `lib/site.ts`; pages import them from there and never hard-code them. To change the photo, replace `public/images/arno-sharon.jpg` (or point `couplePhoto.src` at another file).
- Brand colors and fonts live in `tailwind.config.ts` (`brand.*` tokens) and `app/globals.css`.
- Browser → Next.js pages and API routes on Vercel → Supabase.

## Data
- `contact_submissions`: contact form requests.
- `mealplanner_leads`: one row per email (upsert), with goal, preferences, consent and timestamps.
- `clients`: a soft CRM table, updated best-effort; may not exist.

## This release adds
- Phase 1: a parents homepage; a starter-plan request that reuses the meal-planner generation and PDF and saves a `mealplanner_leads` row with a new nullable `source` column set to `fit-met-kids` (additive schema change, SQL added to the README); `scripts/stats.ts` behind `npm run stats`, counting `source = 'fit-met-kids'` rows by `created_at`; `app/health/route.ts`; Vitest and `npm run check`; a GitHub Actions workflow running `npm ci` and `npm run check` on every pull request and on main.
- Palette: `brand` tokens become black, white and beige `#D5CBBA`; components keep using the tokens rather than hard-coded colors.
- Phase 2: a program page for Fit met Kids. Phase 3: story page and remaining pages restyled.

## Boundaries
- Secrets (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `INSTAGRAM_ACCESS_TOKEN`) come from the environment, never committed; `.env.example` lists them. The site builds, starts and passes `npm run check` with none set.
- Supabase down or not configured: pages still render, forms return a Dutch error, and `npm run stats` prints `not connected`.
- Instagram missing: the feed section is hidden.
- The service-role key is only used in server code, never shipped to the browser.
- The challenge and all payments live on elevateyourlife.be; this site only links there.

## Decisions deferred
- Kid-specific portions in the family meal plan: settled if starter-plan leads reach the bet's threshold.
- Email follow-up for leads: settled after the bet's 30-day window.
