create table public.portal_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('parent', 'coach')),
  family_id bigint references public.families(id) on delete cascade,
  coach_id bigint references public.coaches(id) on delete cascade,
  country text not null check (country in ('SG', 'MY', 'ID')),
  created_at timestamptz not null default now(),
  check (
    (role = 'parent' and family_id is not null and coach_id is null) or
    (role = 'coach' and coach_id is not null and family_id is null)
  )
);

create index portal_profiles_family_id_idx on public.portal_profiles (family_id);
create index portal_profiles_coach_id_idx on public.portal_profiles (coach_id);

comment on table public.portal_profiles is
  'Maps a Supabase auth user to exactly one parent family or one coach record.';
