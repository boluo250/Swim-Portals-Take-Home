insert into public.portal_profiles (id, role, family_id, coach_id, country)
select id, 'parent', 1, null, 'SG'
from auth.users
where email = 'parent.tan@example.com'
on conflict (id) do update
set role = excluded.role,
    family_id = excluded.family_id,
    coach_id = excluded.coach_id,
    country = excluded.country;

insert into public.portal_profiles (id, role, family_id, coach_id, country)
select id, 'parent', 2, null, 'SG'
from auth.users
where email = 'parent.lim@example.com'
on conflict (id) do update
set role = excluded.role,
    family_id = excluded.family_id,
    coach_id = excluded.coach_id,
    country = excluded.country;

insert into public.portal_profiles (id, role, family_id, coach_id, country)
select id, 'coach', null, 1, 'SG'
from auth.users
where email = 'coach.don@example.com'
on conflict (id) do update
set role = excluded.role,
    family_id = excluded.family_id,
    coach_id = excluded.coach_id,
    country = excluded.country;

insert into public.portal_profiles (id, role, family_id, coach_id, country)
select id, 'coach', null, 2, 'SG'
from auth.users
where email = 'coach.ben@example.com'
on conflict (id) do update
set role = excluded.role,
    family_id = excluded.family_id,
    coach_id = excluded.coach_id,
    country = excluded.country;
