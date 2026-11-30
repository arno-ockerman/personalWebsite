# beinspiredbyus.be

## What this is
The personal-brand site of Arno and Sharon, inspiring parents to get healthier through Fit met Kids, their 21-day program for parents. The site inspires, captures leads (a free 7-day family meal plan) and links to the challenge on elevateyourlife.be; it sells nothing. Next.js 14 (App Router) · React 18 · TypeScript strict · Tailwind 3 · Supabase (server-side only) · Vercel. Pages and copy are in Dutch.

- What we're building and why: `PRD.md`
- What's in and out of scope: `direction.md`
- Stack, how it runs, and the shape: `architecture.md`
- Conventions every change follows: `engineering.md`

## Architecture map
```
app/                      # App Router pages (Dutch routes: mijn-verhaal, aanbod, transformaties, macros, mealplanner, contact)
app/api/                  # Server routes: contact, macros/save, mealplanner/{generate,pdf,subscribe}
components/               # Shared UI + feature flows (contact/, macros/, mealplanner/)
lib/mealplanner/          # Deterministic meal-plan generation, recipes, PDF
lib/supabase/server.ts    # The only Supabase client (service role, server only)
lib/env.ts                # The only place env vars are read
lib/site.ts               # Owner names, program name, challenge URL, couple photo (never hard-code these in pages)
lib/instagram/            # Optional feed; hidden when the token is missing
tailwind.config.ts        # `brand.*` color tokens (the palette lives here, not in components)
.env.example              # Every env var, empty or fake values
```
Planned in Phase 1 (see `architecture.md`): `scripts/stats.ts`, `app/health/route.ts`, Vitest, `npm run check`.

## Ground rules (conventions)
- **Brand:** colors come from the Tailwind `brand` tokens; no hex colors in components or pages (`lib/og.tsx` and `lib/mealplanner/pdf.ts` are the only exceptions and mirror the tokens). Phase 1 recolors the tokens to black, white and beige `#D5CBBA`. No supplement or company brand names; no medical or weight-loss claims in copy.
- **Copy:** all user-facing text is Dutch. Owner names, program name, challenge URL and the couple photo come from `lib/site.ts`.
- **Secrets:** read through `lib/env.ts`, never committed. The service-role key stays in server code. The site must build and pass checks with no env set.
- **Data:** schema changes are additive only (nullable columns or new tables); put the SQL in the README's Supabase section.
- **Errors:** a failed save shows a Dutch error and keeps what the user typed. After a lead is saved, a failing follow-up write (`clients` CRM) is logged, not surfaced, so retries never duplicate a lead.
- **UI state:** update the screen from what the server returned, never from a pre-request copy.
- **Lead sources (from Phase 1):** tags like `fit-met-kids` are defined once in `lib/` and imported, never retyped as strings.
- **Responsive and accessible:** every page works at 390 px; fields and buttons are labelled and keyboard reachable.
- **Testing (from Phase 1):** every behavior change gets a Vitest `*.test.ts` beside the code; tests never hit Supabase, Instagram or the network.
- **Cross-platform:** no bash-only scripts, hard-coded paths or path separators (Phase 1 adds CI on Linux and Windows).
- **Git:** one outcome per pull request; add a dependency only when it removes real work and say why in the PR.

## Where new code goes
- **A new page:** `app/<dutch-slug>/page.tsx` plus an `opengraph-image.tsx` next to it using `lib/og.tsx`; add the route to `app/sitemap.ts` and the nav array in `components/SiteHeader.tsx`.
- **A new form or lead flow:** a client component under `components/<feature>/` posting to a route in `app/api/<feature>/route.ts`; follow `.claude/references/lead-capture-routes.md`. Reuse the meal-planner generate, PDF and subscribe routes for the starter plan; don't build a second engine.
- **Domain logic:** `lib/<feature>/`, pure functions. Server-only code imports `server-only` (see `lib/instagram/server.ts` and `lib/supabase/server.ts`).
- **Shared UI:** `components/` root, built from `Container`, `SectionTitle`, `Button`, `Badge` rather than new primitives.

## Working principles (agent steering)
- **Approach:** plan first, then build. For anything beyond a small change, write a short plan and state assumptions before touching code. Read `direction.md` before deciding scope.
- **When unsure:** ask a clarifying question. Never guess or invent copy, requirements or marketing claims.
- **Scope:** do what was asked; this is a reuse-and-restyle release, not a rewrite. Log adjacent issues instead of fixing them inline.
- **Engineering primitives:** simplest thing that works; reuse before rebuild; fail loudly with an explicit error, never silently; test first for behavior changes (from Phase 1).
- **Out of bounds:** payments, accounts/logins, automated email sequences, and medical claims. The challenge and payments live on elevateyourlife.be.
- **Verify:** run the real commands below and report their output; a green self-written test is not proof on its own.

## Commands
- install: `npm ci` · run: `npm run dev` (port 3000) · type-check: `npm run typecheck` · lint: `npm run lint` · build: `npm run build`
- Phase 1 adds: `npm run check` (type-check + lint + vitest; must pass before any pull request) and `npm run stats` (the bet's signal). Until they exist, run `typecheck`, `lint` and `build`.

## On-demand context
- Conventions and judgment: the root `engineering.md` (what code is judged against) and `direction.md` (what the project is and is not) are the source of truth. The same-named files in `.claude/references/` still describe the course's AI Tutor demo; ignore them.
- Lead-capture routes and forms: `.claude/references/lead-capture-routes.md`.
- Other reference guides in `.claude/references/` (architecture patterns, component and API best practices, codebase search) are generic course material; check them against this repo before relying on them.
- Skills and workflows: `.claude/skills/`, `.archon/workflows/`.
