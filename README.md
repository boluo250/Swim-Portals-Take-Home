# Swim Portals Take-Home

A small Next.js + Supabase implementation of role-scoped parent and coach portals for arranged swim trials.

The original starter SQL files were not present in the provided folder, so `supabase/migrations/0001_init.sql` and `supabase/seed.sql` were reconstructed from `schema-excerpt.md`. The security model and portal code are implemented on top of that reconstructed starter.

## What Is Built

- Parent portal at `/parent`
  - Shows the signed-in family's learners with name, age, level, qualification, and trial status.
  - Shows arranged trial date, day, timeslot, pool, and coach.
  - Allows a parent to rename their own learner through `rename_learner`.
- Coach portal at `/coach`
  - Shows the signed-in coach's assigned trials grouped by date and pool.
  - Shows learner name, level, age, and timeslot.
  - Allows a coach to set a learner level through `set_learner_level`.
- Real loading, empty, and error states.
- RLS-backed data isolation and RPC-only writes.

## Setup

Create a Supabase project, then run the SQL in this order:

1. `supabase/migrations/0001_init.sql`
2. `supabase/seed.sql`
3. `supabase/migrations/0002_portal_profiles.sql`
4. `supabase/migrations/0003_rls_policies.sql`
5. `supabase/migrations/0004_portal_rpcs.sql`

Create and confirm these auth users with password `swimtest123`:

| Login | Role mapping |
| --- | --- |
| `parent.tan@example.com` | Family 1, Tan Family |
| `parent.lim@example.com` | Family 2, Lim Family |
| `coach.don@example.com` | Coach 1, Don |
| `coach.ben@example.com` | Coach 2, Ben |

You can create the users in the Supabase Dashboard. For local Supabase, `supabase/auth_users.sql` is also provided as a convenience script.

After the auth users exist, run:

```sql
-- supabase/portal_profiles_seed.sql
```

Then install and run the app:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Tests

The test suite signs in as the four provided accounts and checks the RLS/RPC boundaries:

```bash
npm test
```

The tests require `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the environment.

## Your Decisions

> **How I linked logins to families/coaches:**

I added `public.portal_profiles`, keyed by `auth.users.id`. Each profile has exactly one role: `parent` with one `family_id`, or `coach` with one `coach_id`. A `check` constraint prevents mixed or missing mappings. RLS policies and helper functions read this table to resolve the current user.

> **Key tradeoffs I made, and why:**

I used a database mapping table rather than `user_metadata` because it is easier to constrain, audit, and reference from RLS. I also kept both writes behind `SECURITY DEFINER` RPC functions instead of granting direct `UPDATE` on `learners`; that makes it clear that parents can only rename learners and coaches can only change levels. The UI is intentionally compact so the submission prioritizes isolation, consistency, and readable implementation over extra product surface.

> **What I deliberately left out, and what I'd do with more time:**

I did not build admin tools, billing, enrollment, follow-up automation, AI chat, or Airtable sync. With more time I would add a richer E2E suite, audit logging for the two write operations, and generated Supabase types from a live database.
