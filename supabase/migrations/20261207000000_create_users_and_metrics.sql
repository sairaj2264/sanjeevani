begin;

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique
);

comment on table public.users is
  'Application-facing user row. Identity and authentication remain managed by Supabase Auth.';

create table public.metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  measured_at timestamptz not null default now(),

  age smallint check (age between 0 and 130),
  gender text,
  height_feet smallint check (height_feet between 0 and 10),
  height_inches smallint check (height_inches between 0 and 11),

  body_weight numeric(10, 2) check (body_weight >= 0),
  bmi numeric(8, 2) check (bmi >= 0),
  body_fat numeric(6, 2) check (body_fat between 0 and 100),
  muscle_rate numeric(6, 2) check (muscle_rate between 0 and 100),
  body_water numeric(6, 2) check (body_water between 0 and 100),
  bone_mass numeric(10, 2) check (bone_mass >= 0),
  bmr numeric(10, 2) check (bmr >= 0),
  metabolic_age smallint check (metabolic_age >= 0),
  visceral_fat numeric(6, 2) check (visceral_fat between 0 and 100),
  subcutaneous_fat numeric(6, 2) check (subcutaneous_fat between 0 and 100),
  protein_mass numeric(10, 2) check (protein_mass >= 0),
  muscle_mass numeric(10, 2) check (muscle_mass >= 0),
  weight_without_fat numeric(10, 2) check (weight_without_fat >= 0),
  obesity_level text,
  skeletal_muscle_mass numeric(10, 2) check (skeletal_muscle_mass >= 0),
  ideal_body_weight numeric(10, 2) check (ideal_body_weight >= 0),
  water_weight numeric(10, 2) check (water_weight >= 0),
  obesity_grade text,
  fat_mass numeric(10, 2) check (fat_mass >= 0),
  body_score numeric(6, 2) check (body_score >= 0),

  created_at timestamptz not null default now(),
  modified_at timestamptz not null default now()
);

comment on table public.metrics is
  'Time-stamped personal and body-composition measurements. Trend values are derived from measurement history.';
comment on column public.metrics.body_weight is 'Kilograms.';
comment on column public.metrics.height_feet is 'Height component in feet.';
comment on column public.metrics.height_inches is 'Remaining height component in inches (0-11).';
comment on column public.metrics.body_fat is 'Percentage points.';
comment on column public.metrics.muscle_rate is 'Percentage points.';
comment on column public.metrics.body_water is 'Percentage points.';
comment on column public.metrics.bone_mass is 'Kilograms.';
comment on column public.metrics.bmr is 'Kilocalories per day.';
comment on column public.metrics.visceral_fat is 'Percentage points, as supplied by the source measurement.';
comment on column public.metrics.subcutaneous_fat is 'Percentage points.';
comment on column public.metrics.protein_mass is 'Kilograms.';
comment on column public.metrics.muscle_mass is 'Kilograms.';
comment on column public.metrics.weight_without_fat is 'Kilograms.';
comment on column public.metrics.skeletal_muscle_mass is 'Kilograms.';
comment on column public.metrics.ideal_body_weight is 'Kilograms.';
comment on column public.metrics.water_weight is 'Kilograms.';
comment on column public.metrics.fat_mass is 'Kilograms.';

create index metrics_user_measured_at_idx
  on public.metrics (user_id, measured_at desc);

create or replace function public.sync_auth_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

create trigger sync_auth_user_email_after_write
  after insert or update of email on auth.users
  for each row execute function public.sync_auth_user_email();

insert into public.users (id, email)
select id, email from auth.users
on conflict (id) do update
  set email = excluded.email;

create or replace function public.set_metrics_modified_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.modified_at = now();
  return new;
end;
$$;

create trigger set_metrics_modified_at_before_update
  before update on public.metrics
  for each row execute function public.set_metrics_modified_at();

alter table public.users enable row level security;
alter table public.metrics enable row level security;

create policy "Users can read their own user row"
  on public.users for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can read their own metrics"
  on public.metrics for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own metrics"
  on public.metrics for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own metrics"
  on public.metrics for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own metrics"
  on public.metrics for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.users to authenticated;
grant select, insert, update, delete on public.metrics to authenticated;

commit;
