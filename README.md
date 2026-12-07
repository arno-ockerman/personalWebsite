# beinspiredbyus.be — Personal Website (Phase 1–3)

Next.js 14 (App Router) + Tailwind + React Hook Form + Supabase contact submissions.

## Local setup

1. Install deps
   - `npm install`
   - (Note: this environment had no DNS/network access to npm; install locally or in a CI environment with internet.)
2. Env vars
   - copy `.env.example` → `.env.local`
   - set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   - optional: `INSTAGRAM_ACCESS_TOKEN` (Instagram Graph API) to show latest posts on the homepage
3. Run
   - `npm run dev`

## Supabase table

Create a table `contact_submissions`:

```sql
create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  topic text not null,
  message text,
  source text,
  user_agent text,
  ip text
);
```

If you want to use the **service role key**, keep the table private (no need for RLS).

Create a table `mealplanner_leads`:

```sql
create table if not exists public.mealplanner_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  email text not null,
  goal text not null,
  preferences jsonb,
  consent boolean default true
);
```

Before deploying the starter-plan flow, check for exact duplicates and for collisions after the normalization used for new submissions. These queries are read-only:

```sql
select email, count(*) from public.mealplanner_leads group by email having count(*) > 1;
select lower(trim(email)) as normalized_email, count(*), array_agg(id) as ids
from public.mealplanner_leads group by lower(trim(email)) having count(*) > 1;
select id, email from public.mealplanner_leads where email <> lower(trim(email));
```

If any query returns rows, stop and resolve preservation of those rows separately before proceeding. Do not automatically delete, merge or normalize historical rows. The following additive migration must be applied and the index verified before deployment:

```sql
alter table public.mealplanner_leads add column if not exists source text;
alter table public.mealplanner_leads add column if not exists phone text;
alter table public.mealplanner_leads add column if not exists want_coaching boolean;
alter table public.mealplanner_leads add column if not exists plan_id text;
alter table public.mealplanner_leads add column if not exists download_count integer;
alter table public.mealplanner_leads add column if not exists updated_at timestamptz;
create unique index if not exists mealplanner_leads_email_key on public.mealplanner_leads (email);
```

New emails are trimmed and lowercased before the email upsert. Existing IDs and creation timestamps are preserved; an ordinary planner request does not clear an existing parent source. No historical attribution is backfilled. The index ensures concurrent submissions of the same normalized email share one row.

## Deploy (Vercel)

- Framework preset: Next.js
- Add env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- Optional: `INSTAGRAM_ACCESS_TOKEN`
- Deploy

---

## 🚀 Setup Instructions (for Arno)

### 1. Supabase Database Tables

Use the migration and duplicate preflight in the Supabase section above before deploying the meal planner.

Run this SQL in Supabase SQL Editor (https://supabase.com/dashboard/project/uldlxqyqmpjznmnokbjz/sql):

```sql
-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  topic text NOT NULL,
  message text
);

-- Mealplanner leads
CREATE TABLE IF NOT EXISTS mealplanner_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  email text NOT NULL,
  goal text NOT NULL,
  preferences jsonb,
  consent boolean DEFAULT true
);
```

### 2. Vercel Environment Variables ✅
Already configured:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### 3. Custom Domain (Optional)
1. Go to Vercel → Project Settings → Domains
2. Add `beinspiredbyus.be`
3. Update DNS at your registrar

### 4. Redeploy
After creating tables, trigger a redeploy in Vercel to ensure everything works.

---

Built with ❤️ by Jarvis & Mike
