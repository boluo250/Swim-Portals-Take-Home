# Schema excerpt - Swim Portals take-home

This is the slice of our production CRM you need. Read it carefully before you start. It is short on purpose, but a few details matter more than they first appear.

## Naming conventions

| Term | Meaning |
|---|---|
| **Family** | The root record for a household. Everything hangs off a family. |
| **Contact** | The adult who messages us (usually a parent). Always belongs to one family. One contact per family is the `is_primary_contact`. |
| **Learner** | The person who will swim (a child or an adult). Belongs to a **family**, not to a specific contact, so siblings share a `family_id`. |
| **Trial** | A single trial session arranged for a learner, with a pool and a coach. |

## Tables

Only these six exist in the starter migration. Types and constraints are in `supabase/migrations/0001_init.sql`.

### `families`

Root record. `country` is one of `SG` / `MY` / `ID`. `location_qualification`, `age_qualification`, and `enquiry_status` track qualification; `pipeline_status` tracks the sales stage (here, everyone is `Trial Arranged`).

### `contacts`

The adult contact. `family_id` links to the family. `is_primary_contact` marks the main one (enforced unique per family). `country` mirrors the family's country.

### `learners`

One row per swimmer. `family_id` links to the family (siblings share it). `learner_name`, `learner_age`, `learner_level`, and `trial_status` describe the swimmer. `learner_level` is the field a **coach sets after a trial**.

### `trials`

One row per trial. Links to a `learner_id`, a `family_id`, a `pool_id`, and a `coach_id`. Holds `trial_date`, `trial_day`, `trial_timeslot`. Note `learner_name` also lives here (see invariants).

### `pools` and `coaches`

Lookup tables. Each has a `country`. Trials reference them.

## Denormalization invariants

Some values are intentionally duplicated for fast reads. If you write to the source, you are responsible for keeping the copy honest.

| Copy | Source of truth | What you must do |
|---|---|---|
| `trials.learner_name` | `learners.learner_name` | When a learner's name changes, the copy on every one of that learner's `trials` rows must change too. In our production system a database trigger does this. **That trigger is not in the starter migration.** If your parent portal lets a parent rename a learner, decide how you keep `trials.learner_name` correct. |
| `learners.location_qualification` | `families.location_qualification` | A denormalized copy for query convenience. Not relevant to the two writes in this task, but do not treat it as a second source of truth. |

## Access model (important)

Our production access model uses Supabase **Row-Level Security** and, today, **only scopes internal admins** by a `country` claim on their auth token.

**Portal logins for parents and coaches do not exist in this schema.** There is no column linking an authenticated user to a family or to a coach. Designing and enforcing that link is the core of this task:

- A logged-in **parent** must resolve to exactly one family, and see only that family's learners and trials.
- A logged-in **coach** must resolve to exactly one coach record, and see only their own trials, never another coach's and never another country's.

You may add a linking column or a small mapping table if you need one. Enforce the isolation with RLS (the starter migration ships with RLS **disabled** on every table). The seed data includes neighbouring families and coaches specifically so your isolation can be verified by logging in as different users.
