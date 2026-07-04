insert into public.families
  (id, family_name, country, location_qualification, age_qualification, enquiry_status, pipeline_status)
overriding system value
values
  (1, 'Tan Family', 'SG', 'Qualified', 'Qualified', 'Trial Arranged', 'Trial Arranged'),
  (2, 'Lim Family', 'SG', 'Qualified', 'Qualified', 'Trial Arranged', 'Trial Arranged'),
  (3, 'Rahman Family', 'MY', 'Qualified', 'Qualified', 'Trial Arranged', 'Trial Arranged'),
  (4, 'Wijaya Family', 'ID', 'Review Needed', 'Qualified', 'Trial Arranged', 'Trial Arranged');

insert into public.contacts
  (id, family_id, contact_name, email, phone, is_primary_contact, country)
overriding system value
values
  (1, 1, 'Grace Tan', 'parent.tan@example.com', '+65 8000 1001', true, 'SG'),
  (2, 2, 'Mabel Lim', 'parent.lim@example.com', '+65 8000 1002', true, 'SG'),
  (3, 3, 'Aisha Rahman', 'aisha.rahman@example.com', '+60 12 000 1003', true, 'MY'),
  (4, 4, 'Budi Wijaya', 'budi.wijaya@example.com', '+62 812 000 1004', true, 'ID');

insert into public.pools
  (id, pool_name, country, address)
overriding system value
values
  (1, 'OCBC Aquatic Centre', 'SG', '7 Stadium Drive'),
  (2, 'Queenstown Swimming Complex', 'SG', '473 Stirling Road'),
  (3, 'Bukit Jalil Aquatic Centre', 'MY', 'Kuala Lumpur Sports City'),
  (4, 'Gelora Bung Karno Aquatic Stadium', 'ID', 'Jakarta');

insert into public.coaches
  (id, coach_name, country, email)
overriding system value
values
  (1, 'Don', 'SG', 'coach.don@example.com'),
  (2, 'Ben', 'SG', 'coach.ben@example.com'),
  (3, 'Farah', 'MY', 'coach.farah@example.com'),
  (4, 'Adi', 'ID', 'coach.adi@example.com');

insert into public.learners
  (id, family_id, learner_name, learner_age, learner_level, trial_status, location_qualification)
overriding system value
values
  (1, 1, 'Emma Tan', 7, 'Beginner', 'Trial Arranged', 'Qualified'),
  (2, 1, 'Lucas Tan', 10, 'Intermediate', 'Trial Arranged', 'Qualified'),
  (3, 2, 'Noah Lim', 8, 'Beginner', 'Trial Arranged', 'Qualified'),
  (4, 3, 'Sofia Rahman', 9, 'Beginner', 'Trial Arranged', 'Qualified'),
  (5, 4, 'Rafi Wijaya', 11, 'Intermediate', 'Trial Arranged', 'Review Needed');

insert into public.trials
  (id, learner_id, family_id, pool_id, coach_id, learner_name, trial_date, trial_day, trial_timeslot)
overriding system value
values
  (1, 1, 1, 1, 1, 'Emma Tan', '2026-07-08', 'Wednesday', '09:00-09:30'),
  (2, 2, 1, 1, 1, 'Lucas Tan', '2026-07-08', 'Wednesday', '09:30-10:00'),
  (3, 3, 2, 2, 2, 'Noah Lim', '2026-07-09', 'Thursday', '16:00-16:30'),
  (4, 4, 3, 3, 3, 'Sofia Rahman', '2026-07-10', 'Friday', '10:00-10:30'),
  (5, 5, 4, 4, 4, 'Rafi Wijaya', '2026-07-11', 'Saturday', '11:00-11:30');

select setval(pg_get_serial_sequence('public.families', 'id'), (select max(id) from public.families));
select setval(pg_get_serial_sequence('public.contacts', 'id'), (select max(id) from public.contacts));
select setval(pg_get_serial_sequence('public.pools', 'id'), (select max(id) from public.pools));
select setval(pg_get_serial_sequence('public.coaches', 'id'), (select max(id) from public.coaches));
select setval(pg_get_serial_sequence('public.learners', 'id'), (select max(id) from public.learners));
select setval(pg_get_serial_sequence('public.trials', 'id'), (select max(id) from public.trials));
