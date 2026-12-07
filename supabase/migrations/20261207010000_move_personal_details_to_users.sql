begin;

alter table public.users
  add column if not exists name text,
  add column if not exists age smallint check (age between 0 and 130),
  add column if not exists gender text,
  add column if not exists height_feet smallint check (height_feet between 0 and 10),
  add column if not exists height_inches smallint check (height_inches between 0 and 11);

-- Preserve the most recent personal details before removing them from metrics.
with latest_personal_details as (
  select distinct on (user_id)
    user_id,
    age,
    gender,
    height_feet,
    height_inches
  from public.metrics
  order by user_id, measured_at desc, created_at desc, id
)
update public.users as users
set age = coalesce(users.age, latest.age),
    gender = coalesce(users.gender, latest.gender),
    height_feet = coalesce(users.height_feet, latest.height_feet),
    height_inches = coalesce(users.height_inches, latest.height_inches)
from latest_personal_details as latest
where users.id = latest.user_id;

alter table public.metrics
  drop column if exists age,
  drop column if exists gender,
  drop column if exists height_feet,
  drop column if exists height_inches;

create policy "Users can update their own personal details"
  on public.users for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant update (name, age, gender, height_feet, height_inches)
  on public.users to authenticated;

commit;
