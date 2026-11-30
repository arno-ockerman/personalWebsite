# Engineering

- **One command checks everything:** `npm run check` runs the type check, lint and every test. Every change keeps it green.
- **Tests:** every behavior change comes with a Vitest test that fails without it, in a `*.test.ts` file beside the code. API routes are tested by calling their handlers with a fake Supabase client; tests never call Supabase, Instagram or any network service.
- **Runs everywhere:** commands and scripts work on Windows, macOS and Linux, and CI runs the checks on Linux and Windows. No bash-only scripts, and no hard-coded paths or path separators.
- **Dependencies:** add one only when it removes real work. Say why in the pull request.
- **Data:** schema changes are additive (new nullable columns or new tables), and the SQL goes in the README's Supabase section. Never commit `.env*` files except `.env.example`.
- **Failures are never silent:** a save that fails shows the user an error in Dutch and keeps what they typed. Once a lead is saved, the request succeeds even if a follow-up write (the `clients` CRM update) fails; log that failure instead, so a retry never duplicates a lead.
- **UI state follows the server:** after each request, update the screen from what the server returned, never from a copy taken before the request.
- **Lead sources live in one list:** source tags such as `fit-met-kids` are defined once in `lib/` and imported by the routes and `scripts/stats.ts`, never retyped as strings.
- **Site facts in one place:** owner names, program name, challenge URL and the couple photo come from `lib/site.ts`; never hard-code them in a page.
- **Secrets:** read from the environment through `lib/env.ts`; `.env.example` lists every variable with an empty or fake value.
- **Brand:** colors come from the Tailwind `brand` tokens (beige, black, white); no hard-coded hex colors in components. No supplement or company brand names, no medical or weight-loss promises in copy.
- **Copy:** user-facing text is Dutch.
- **UI:** every page works at 390 px wide; buttons and form fields are keyboard reachable and labelled.
- **Small changes:** one outcome per pull request.
