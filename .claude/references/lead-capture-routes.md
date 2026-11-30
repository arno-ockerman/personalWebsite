# Lead-capture API routes

Read this when you add or change a route under `app/api/` or a form that posts to one. The evidence is `app/api/contact/route.ts` and `app/api/mealplanner/subscribe/route.ts`.

- **Shape:** `export async function POST(req: Request)` wrapped in one `try/catch`. Parse with `req.json().catch(() => null)`, then return `{ ok: false, error }` with 400 on bad input and 500 on a failed save. Success is `{ ok: true }`.
- **Validation:** hand-written per route (`cleanString`, `isValidEmail`, allow-lists typed from `lib/mealplanner/types.ts`). There is no schema library and no shared helper yet. Don't add one for a single change; if a third route needs the same helpers, extract them to `lib/` in their own PR.
- **Errors:** every user-facing message is Dutch. A failed save returns an error the form shows while keeping what the user typed.
- **Consent:** a lead is saved only when `consent` is true.
- **Writes:** the `mealplanner_leads` upsert is the lead, so it decides success or failure. Follow-up writes (the `clients` CRM) are best-effort: log the failure and still return `{ ok: true }`.
- **Supabase:** always through `getSupabaseAdmin()` in `lib/supabase/server.ts`, on the server only.
- **Spam:** the contact route uses a honeypot field (`company`) and answers `{ ok: true }` without saving. Keep that on public forms.
- **Tests (from Phase 1):** call the exported `POST` handler with a fake Supabase client; never hit the network.
