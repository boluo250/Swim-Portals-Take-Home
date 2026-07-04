create or replace function public.rename_learner(
  p_learner_id bigint,
  p_learner_name text
)
returns public.learners
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.portal_profiles%rowtype;
  v_learner public.learners%rowtype;
  v_clean_name text;
begin
  v_clean_name := nullif(trim(p_learner_name), '');

  if v_clean_name is null or char_length(v_clean_name) > 120 then
    raise exception 'Learner name must be between 1 and 120 characters'
      using errcode = '22023';
  end if;

  select *
    into v_profile
  from public.portal_profiles
  where id = auth.uid()
    and role = 'parent';

  if not found then
    raise exception 'Only parent accounts can rename learners'
      using errcode = '42501';
  end if;

  select *
    into v_learner
  from public.learners
  where id = p_learner_id
    and family_id = v_profile.family_id
  for update;

  if not found then
    raise exception 'Learner not found for this parent account'
      using errcode = '42501';
  end if;

  update public.learners
  set learner_name = v_clean_name
  where id = p_learner_id
  returning * into v_learner;

  update public.trials
  set learner_name = v_clean_name
  where learner_id = p_learner_id
    and family_id = v_profile.family_id;

  return v_learner;
end;
$$;

create or replace function public.set_learner_level(
  p_learner_id bigint,
  p_learner_level text
)
returns public.learners
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.portal_profiles%rowtype;
  v_learner public.learners%rowtype;
  v_clean_level text;
begin
  v_clean_level := nullif(trim(p_learner_level), '');

  if v_clean_level is null or char_length(v_clean_level) > 80 then
    raise exception 'Learner level must be between 1 and 80 characters'
      using errcode = '22023';
  end if;

  select *
    into v_profile
  from public.portal_profiles
  where id = auth.uid()
    and role = 'coach';

  if not found then
    raise exception 'Only coach accounts can set learner levels'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.trials t
    join public.coaches c on c.id = t.coach_id
    join public.pools p on p.id = t.pool_id
    where t.learner_id = p_learner_id
      and t.coach_id = v_profile.coach_id
      and c.country = v_profile.country
      and p.country = v_profile.country
  ) then
    raise exception 'Learner is not assigned to this coach account'
      using errcode = '42501';
  end if;

  update public.learners
  set learner_level = v_clean_level
  where id = p_learner_id
  returning * into v_learner;

  return v_learner;
end;
$$;

revoke all on function public.rename_learner(bigint, text) from public;
revoke all on function public.set_learner_level(bigint, text) from public;
grant execute on function public.rename_learner(bigint, text) to authenticated;
grant execute on function public.set_learner_level(bigint, text) to authenticated;
