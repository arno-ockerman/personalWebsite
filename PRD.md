# Ouderkracht 21: more energy for parents, so they can enjoy their kids

> **Release:** next release of arno-ockerman/personalWebsite (beinspiredbyus.be) · **Kind:** web app · **Owner:** arno-ockerman

## Problem

Busy moms and dads, roughly 30 to 45, are tired by the evening and have no energy left to play with their kids. They try a diet or the gym on their own, quit within weeks, and don't know whose advice to trust. Today's site speaks to "ambitious men building a strong body", so a parent who lands on it doesn't see themselves in it and leaves.

## Evidence

- Arno and his wife became parents for the first time 10 weeks ago and live this problem themselves (the owner's own experience).
- The site already captures meal-planner leads and contact requests, so a lead flow parents use can be counted with what exists.
- Assumption: parents who are tired but motivated will trade an email for a free 7-day family meal plan. Validate by the bet below.
- Assumption: parents want a parent-specific layer (check-ins, family recipes, guidance from a couple who are new parents too) on top of the 21-day challenge, not the challenge alone. Validate by how many starter-plan leads later ask about the program.

## Why build it, and why now

Generic diet and fitness plans ignore the reality of a family: little sleep, kids' meals, no time for the gym. Ouderkracht 21 is the 21-day program by Arno and his wife, running alongside the 21-day challenge on elevateyourlife.be, with extras made for parents: check-ins, family recipes and personal guidance. Parents switch because it comes from a couple in the same situation, and because it fits around family life instead of competing with it. Now: the owners just became parents, so their story and credibility for this audience are fresh, and the challenge platform already exists, so the site only has to inspire and capture interest.

## Users and the job

- **Primary user:** a mom or dad with young kids who wants more energy and a healthier family routine, browsing on a phone.
- **Job:** When I realize I'm too tired to really enjoy my kids, I want a simple, trustworthy plan made for parents, so I can feel better without turning family life upside down.
- **Not for:** athletes and bodybuilders chasing performance goals; people looking to buy products or supplements on this site.

## The bet

- **Hypothesis:** If we ship a site that pitches Ouderkracht 21 to parents, parents will ask for the free 7-day family meal plan, because it's a low-risk first step from a couple who understands their situation.
- **Signal:** the number of new starter-plan leads that came through the parents (Ouderkracht) flow.
- **Command:** `npm run stats` prints `ouderkracht starter-plan leads: last 30 days <n>, total <n>`. Phase 1 builds this command. Without database credentials it prints the same line with `not connected` instead of numbers.
- **Threshold:** at least 30 new starter-plan leads.
- **Window:** the 30 days after the Phase 1 homepage goes live on beinspiredbyus.be.
- **Wrong if:** fewer than 10 starter-plan leads come in over those 30 days.

## Outcome

- A parent landing on the homepage immediately sees the site is for parents, what Ouderkracht 21 is, and what they get in it.
- A parent can get a free 7-day family meal plan in a few steps.
- The 21-day challenge is presented as one tool inside the program, with a link to elevateyourlife.be where it runs.
- The site looks like elevateyourlife.be: beige, black and white.
- Arno can see how many parents asked for the starter plan with one command.

## Invariants

- No payments or checkout on this site; buying and the challenge itself stay on elevateyourlife.be.
- No supplement or company brand names; personal brand only.
- No medical claims and no promised weight-loss numbers.
- A lead is only saved with the parent's explicit consent.
- The site keeps working when the database or Instagram is unavailable: pages render, and forms show an error instead of silently losing what was typed.

## Acceptance

- [ ] On a 390 px wide phone screen, the homepage's first screen names parents as the audience and Ouderkracht 21 as the program.
- [ ] A parent can request the free 7-day family meal plan and download it, start to finish, in under 2 minutes.
- [ ] Every page uses only the beige, black and white palette (plus greys), with no leftover dark-red or green brand accents.
- [ ] The program page lists what parents get (21 days, check-ins, family recipes, personal guidance) and links to the challenge on elevateyourlife.be.
- [ ] `npm run stats` prints the starter-plan lead count.

## Phases

### Phase 1: Parents homepage and starter plan

- **Proves:** parents can find the program and leave their email for the free family plan, and we can count it.
- **Outcome:** a parent opens the homepage, sees the Ouderkracht 21 pitch in the new beige/black/white style, requests the 7-day family meal plan, and downloads it; the lead is saved tagged as coming from the parents flow.
- **Acceptance:**
  - [ ] The site starts with one command; the homepage shows the Ouderkracht 21 pitch for parents (the pain, what they get, the 21-day challenge as one tool) in beige, black and white, and the shared header, footer and buttons use that palette.
  - [ ] A parent enters their email, ticks consent, and gets the 7-day family meal plan as a download; the lead is saved tagged as the parents flow, and a second request with the same email does not create a second lead.
  - [ ] If saving fails (for example no database credentials), the form shows an error in Dutch and keeps the typed email.
  - [ ] `npm run stats` exists and prints `ouderkracht starter-plan leads: last 30 days <n>, total <n>`, even when the numbers are zero or the database is not connected.
  - [ ] One command runs every test (`npm run check`), and CI runs it on every pull request.
- **Before Phase 2 is filed:** Phase 1 is merged, CI is green on main, and a test request on the deployed site appears in `npm run stats`.

### Phase 2: The Ouderkracht 21 program page

- **Proves:** parents can understand the full program and how it fits with the challenge.
- **Outcome:** a dedicated program page explains the parents' pain points, what's in the 21 days (check-ins, family recipes, personal guidance from Arno and his wife), how it runs together with the 21-day challenge on elevateyourlife.be, and ends with the starter-plan request and a link to the challenge. The homepage and navigation lead to it.
- **Acceptance:**
  - [ ] The program page is reachable from the header on every page and from the homepage.
  - [ ] It lists at least four things parents get, and says in one sentence how it relates to the challenge.
  - [ ] Its challenge link goes to elevateyourlife.be, and the old challenge links on other pages point there too.
  - [ ] It contains the same starter-plan request as the homepage, saved with the same parents tag.
- **Before Phase 3 is filed:** Phase 2 is merged and a person can go homepage → program page → starter-plan download on the deployed site.

### Phase 3: Our story as new parents, sitewide restyle

- **Proves:** the owners' story as new parents builds trust, and the whole site feels like one family-focused brand.
- **Outcome:** the "my story" page tells Arno and his wife's story as first-time parents; the remaining pages (offer, transformations, macros, meal planner, contact) use the beige/black/white style and parent-focused wording where they speak to visitors.
- **Acceptance:**
  - [ ] The story page names both Arno and his wife and their experience as new parents.
  - [ ] No page uses the old dark-red or green brand colors.
  - [ ] No page headline speaks only to "men" as the audience.
- **Before Phase 4 is filed:** n/a (last phase of this release).

## Non-goals

- Payments, checkout or running the challenge on this site (that stays on elevateyourlife.be).
- User accounts or a member area for program participants.
- An English version of the site.
- Automated email follow-up sequences after the starter plan download.
- A new meal-plan engine: the free plan reuses the existing 7-day meal planner, framed for families.

## Open questions

- [ ] Confirm: program name "Ouderkracht 21". Alternatives: "Energieke Ouders 21", "Fit met de Kids". Settled by the owners' choice.
- [ ] Confirm: the challenge link goes to elevateyourlife.be (today's site links to we-makeithappen.com). Settled by the owners giving the exact URL to use.
- [ ] Confirm: palette is beige `#D5CBBA` (already in the site), black and white, matching elevateyourlife.be. Settled by comparing side by side with elevateyourlife.be.
- [ ] Confirm: site copy stays in Dutch, as today.
- [ ] Confirm: the 7-day "family" meal plan is the existing meal planner's plan with family framing (no kid-specific portions yet). Settled by the owners checking one generated plan.
- [ ] Wife's name and photo for the story and program pages. Settled by the owners providing them before Phase 3.
