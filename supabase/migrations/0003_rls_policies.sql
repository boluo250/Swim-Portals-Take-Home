alter table public.families enable row level security;
alter table public.contacts enable row level security;
alter table public.learners enable row level security;
alter table public.trials enable row level security;
alter table public.pools enable row level security;
alter table public.coaches enable row level security;
alter table public.portal_profiles enable row level security;

grant usage on schema public to authenticated;
grant select on public.families to authenticated;
grant select on public.contacts to authenticated;
grant select on public.learners to authenticated;
grant select on public.trials to authenticated;
grant select on public.pools to authenticated;
grant select on public.coaches to authenticated;
grant select on public.portal_profiles to authenticated;

create or replace function public.current_portal_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.portal_profiles where id = auth.uid()
$$;

create or replace function public.current_family_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select family_id from public.portal_profiles where id = auth.uid() and role = 'parent'
$$;

create or replace function public.current_coach_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select coach_id from public.portal_profiles where id = auth.uid() and role = 'coach'
$$;

create or replace function public.current_portal_country()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select country from public.portal_profiles where id = auth.uid()
$$;

revoke all on function public.current_portal_role() from public;
revoke all on function public.current_family_id() from public;
revoke all on function public.current_coach_id() from public;
revoke all on function public.current_portal_country() from public;
grant execute on function public.current_portal_role() to authenticated;
grant execute on function public.current_family_id() to authenticated;
grant execute on function public.current_coach_id() to authenticated;
grant execute on function public.current_portal_country() to authenticated;

create or replace function public.portal_coach_country_matches(p_coach_id bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.coaches c
    where c.id = p_coach_id
      and c.country = public.current_portal_country()
  )
$$;

create or replace function public.portal_coach_can_read_learner(p_learner_id bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trials t
    join public.coaches c on c.id = t.coach_id
    where t.learner_id = p_learner_id
      and t.coach_id = public.current_coach_id()
      and c.country = public.current_portal_country()
  )
$$;

create or replace function public.portal_parent_can_read_pool(p_pool_id bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trials t
    where t.pool_id = p_pool_id
      and t.family_id = public.current_family_id()
  )
$$;

create or replace function public.portal_coach_can_read_pool(p_pool_id bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trials t
    where t.pool_id = p_pool_id
      and t.coach_id = public.current_coach_id()
  )
$$;

create or replace function public.portal_parent_can_read_coach(p_coach_id bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trials t
    where t.coach_id = p_coach_id
      and t.family_id = public.current_family_id()
  )
$$;

revoke all on function public.portal_coach_country_matches(bigint) from public;
revoke all on function public.portal_coach_can_read_learner(bigint) from public;
revoke all on function public.portal_parent_can_read_pool(bigint) from public;
revoke all on function public.portal_coach_can_read_pool(bigint) from public;
revoke all on function public.portal_parent_can_read_coach(bigint) from public;
grant execute on function public.portal_coach_country_matches(bigint) to authenticated;
grant execute on function public.portal_coach_can_read_learner(bigint) to authenticated;
grant execute on function public.portal_parent_can_read_pool(bigint) to authenticated;
grant execute on function public.portal_coach_can_read_pool(bigint) to authenticated;
grant execute on function public.portal_parent_can_read_coach(bigint) to authenticated;

create policy "Users can read their own portal profile"
on public.portal_profiles
for select
to authenticated
using (id = auth.uid());

create policy "Parents can read their family"
on public.families
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and id = public.current_family_id()
);

create policy "Parents can read their family contacts"
on public.contacts
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and family_id = public.current_family_id()
);

create policy "Parents can read family learners"
on public.learners
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and family_id = public.current_family_id()
);

create policy "Coaches can read assigned learners"
on public.learners
for select
to authenticated
using (
  public.current_portal_role() = 'coach'
  and public.portal_coach_can_read_learner(id)
);

create policy "Parents can read family trials"
on public.trials
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and family_id = public.current_family_id()
);

create policy "Coaches can read assigned trials"
on public.trials
for select
to authenticated
using (
  public.current_portal_role() = 'coach'
  and coach_id = public.current_coach_id()
  and public.portal_coach_country_matches(coach_id)
);

create policy "Parents can read relevant pools"
on public.pools
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and public.portal_parent_can_read_pool(id)
);

create policy "Coaches can read relevant pools"
on public.pools
for select
to authenticated
using (
  public.current_portal_role() = 'coach'
  and country = public.current_portal_country()
  and public.portal_coach_can_read_pool(id)
);

create policy "Parents can read relevant coaches"
on public.coaches
for select
to authenticated
using (
  public.current_portal_role() = 'parent'
  and public.portal_parent_can_read_coach(id)
);

create policy "Coaches can read themselves"
on public.coaches
for select
to authenticated
using (
  public.current_portal_role() = 'coach'
  and id = public.current_coach_id()
  and country = public.current_portal_country()
);
