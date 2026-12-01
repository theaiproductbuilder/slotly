-- Slotly MVP schema for a fresh cloud Supabase project.
create extension if not exists btree_gist;

create type public.appointment_status as enum ('confirmed', 'completed', 'cancelled', 'no_show');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null,
  description text,
  logo_url text,
  address text,
  phone text,
  timezone text not null default 'Africa/Lagos',
  currency text not null default 'NGN' check (char_length(currency) = 3),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  price integer check (price >= 0),
  is_active boolean not null default true,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, business_id)
);

create table public.availability (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_available boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, day_of_week),
  check (start_time < end_time)
);

create table public.blocked_times (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz not null,
  reason text,
  created_at timestamptz not null default now(),
  check (start_at < end_at)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  service_id uuid not null,
  booking_reference text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  customer_notes text,
  service_name text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  price integer check (price >= 0),
  currency text not null check (char_length(currency) = 3),
  start_at timestamptz not null,
  end_at timestamptz not null,
  status public.appointment_status not null default 'confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (service_id, business_id) references public.services(id, business_id),
  check (start_at < end_at),
  constraint no_overlapping_confirmed_appointments exclude using gist (
    business_id with =, tstzrange(start_at, end_at, '[)') with &&
  ) where (status = 'confirmed')
);

create index appointments_business_start_idx on public.appointments (business_id, start_at);
create index blocked_times_business_start_idx on public.blocked_times (business_id, start_at);
create index services_business_idx on public.services (business_id);
create index availability_business_idx on public.availability (business_id);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.services enable row level security;
alter table public.availability enable row level security;
alter table public.blocked_times enable row level security;
alter table public.appointments enable row level security;

-- No anonymous table grants or policies. Public booking will use a narrow server API.
revoke all on public.profiles, public.businesses, public.services, public.availability, public.blocked_times, public.appointments from anon;
grant select, insert, update on public.profiles, public.businesses, public.services, public.availability, public.appointments to authenticated;
grant select, insert, delete on public.blocked_times to authenticated;
-- New Supabase projects may grant no Data API privileges to service_role by default.
-- Public page reads use this server-only role; anonymous clients still have no table access.
grant usage on schema public to service_role;
grant select on public.profiles, public.businesses, public.services, public.availability, public.blocked_times, public.appointments to service_role;

create policy "Owner reads profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Owner creates profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Owner updates profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Owner reads business" on public.businesses for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owner creates business" on public.businesses for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owner updates business" on public.businesses for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "Owner reads services" on public.services for select to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner creates services" on public.services for insert to authenticated with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner updates services" on public.services for update to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));

create policy "Owner reads availability" on public.availability for select to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner creates availability" on public.availability for insert to authenticated with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner updates availability" on public.availability for update to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));

create policy "Owner reads blocked times" on public.blocked_times for select to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner creates blocked times" on public.blocked_times for insert to authenticated with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner deletes blocked times" on public.blocked_times for delete to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));

create policy "Owner reads appointments" on public.appointments for select to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner creates appointments" on public.appointments for insert to authenticated with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
create policy "Owner updates appointments" on public.appointments for update to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid()))) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));

-- Keep the profile in sync with email/password registration.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Business owner'));
  return new;
end;
$$;
revoke all on function private.create_profile_for_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.create_profile_for_user();

-- Booking attempts live outside the exposed API. Only the server-side booking RPC writes here.
create table private.booking_attempts (
  request_hash text not null,
  window_start timestamptz not null,
  attempts integer not null default 0,
  primary key (request_hash, window_start)
);

create or replace function public.check_booking_rate_limit(p_request_hash text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  if length(p_request_hash) < 16 then return false; end if;
  insert into private.booking_attempts (request_hash, window_start, attempts)
  values (p_request_hash, date_trunc('hour', now()), 1)
  on conflict (request_hash, window_start) do update set attempts = private.booking_attempts.attempts + 1
  returning attempts into v_count;
  return v_count <= 8;
end;
$$;
revoke all on function public.check_booking_rate_limit(text) from public, anon, authenticated;
grant execute on function public.check_booking_rate_limit(text) to service_role;

-- A single RPC makes revalidation and insertion one transaction. Its narrow grant means
-- only the application's server-side Supabase client can call it.
create or replace function public.book_appointment(
  p_slug text,
  p_service_id uuid,
  p_start_at timestamptz,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_customer_notes text,
  p_request_hash text
) returns table (appointment_id uuid, booking_reference text)
language plpgsql security definer set search_path = '' as $$
declare
  v_business public.businesses%rowtype;
  v_service public.services%rowtype;
  v_local_start timestamp;
  v_end_at timestamptz;
  v_reference text;
begin
  if length(trim(p_customer_name)) < 2 or length(trim(p_customer_name)) > 120
    or length(trim(p_customer_email)) > 254 or p_customer_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    or length(coalesce(p_customer_phone, '')) > 40 or length(coalesce(p_customer_notes, '')) > 1000
    or length(p_request_hash) < 16 then
    raise exception 'Invalid booking details';
  end if;
  select * into v_business from public.businesses where slug = p_slug and is_published = true for update;
  if not found then raise exception 'Booking page is unavailable'; end if;
  select * into v_service from public.services where id = p_service_id and business_id = v_business.id and is_active = true and archived_at is null for share;
  if not found then raise exception 'Service is unavailable'; end if;
  if p_start_at <= now() or p_start_at > now() + interval '30 days' then raise exception 'Time is outside the booking window'; end if;

  v_local_start := p_start_at at time zone v_business.timezone;
  v_end_at := p_start_at + make_interval(mins => v_service.duration_minutes);
  if extract(minute from v_local_start)::integer % 15 <> 0 or extract(second from v_local_start) <> 0 then
    raise exception 'Choose a 15-minute start time';
  end if;
  if not exists (
    select 1 from public.availability a
    where a.business_id = v_business.id and a.day_of_week = extract(dow from v_local_start)::integer
      and a.is_available and v_local_start::time >= a.start_time
      and (v_end_at at time zone v_business.timezone)::date = v_local_start::date
      and (v_end_at at time zone v_business.timezone)::time <= a.end_time
  ) then raise exception 'Time is outside working hours'; end if;
  if exists (select 1 from public.blocked_times x where x.business_id = v_business.id and x.start_at < v_end_at and x.end_at > p_start_at) then
    raise exception 'Time is blocked';
  end if;
  if exists (select 1 from public.appointments a where a.business_id = v_business.id and a.status = 'confirmed' and a.start_at < v_end_at and a.end_at > p_start_at) then
    raise exception 'Slot has just been booked';
  end if;

  v_reference := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  return query insert into public.appointments as inserted (
    business_id, service_id, booking_reference, customer_name, customer_email,
    customer_phone, customer_notes, service_name, duration_minutes, price, currency,
    start_at, end_at, status
  ) values (
    v_business.id, v_service.id, v_reference, trim(p_customer_name), lower(trim(p_customer_email)),
    nullif(trim(coalesce(p_customer_phone, '')), ''), nullif(trim(coalesce(p_customer_notes, '')), ''),
    v_service.name, v_service.duration_minutes, v_service.price, v_business.currency,
    p_start_at, v_end_at, 'confirmed'
  ) returning inserted.id, inserted.booking_reference;
end;
$$;
revoke all on function public.book_appointment(text, uuid, timestamptz, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.book_appointment(text, uuid, timestamptz, text, text, text, text, text) to service_role;

create or replace function private.validate_publishing()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.is_published and (
    not exists (select 1 from public.services s where s.business_id = new.id and s.is_active and s.archived_at is null)
    or not exists (select 1 from public.availability a where a.business_id = new.id and a.is_available)
  ) then raise exception 'Add an active service and working hours before publishing'; end if;
  return new;
end;
$$;
create trigger validate_business_publishing before update of is_published on public.businesses
for each row execute function private.validate_publishing();

create or replace function private.unpublish_without_capacity()
returns trigger language plpgsql set search_path = '' as $$
declare v_business_id uuid;
begin
  v_business_id := new.business_id;
  update public.businesses b set is_published = false
  where b.id = v_business_id and b.is_published and (
    not exists (select 1 from public.services s where s.business_id = b.id and s.is_active and s.archived_at is null)
    or not exists (select 1 from public.availability a where a.business_id = b.id and a.is_available)
  );
  return new;
end;
$$;
create trigger unpublish_after_service_change after update of is_active, archived_at on public.services
for each row execute function private.unpublish_without_capacity();
create trigger unpublish_after_hours_change after update of is_available on public.availability
for each row execute function private.unpublish_without_capacity();

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
create trigger touch_profiles before update on public.profiles for each row execute function private.touch_updated_at();
create trigger touch_businesses before update on public.businesses for each row execute function private.touch_updated_at();
create trigger touch_services before update on public.services for each row execute function private.touch_updated_at();
create trigger touch_availability before update on public.availability for each row execute function private.touch_updated_at();
create trigger touch_appointments before update on public.appointments for each row execute function private.touch_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('business-assets', 'business-assets', true, 2097152, array['image/png','image/jpeg','image/webp']);
create policy "Owner uploads business assets" on storage.objects for insert to authenticated
with check (bucket_id = 'business-assets' and name like (select auth.uid())::text || '/%');
create policy "Owner reads business assets" on storage.objects for select to authenticated
using (bucket_id = 'business-assets' and name like (select auth.uid())::text || '/%');
create policy "Owner updates business assets" on storage.objects for update to authenticated
using (bucket_id = 'business-assets' and name like (select auth.uid())::text || '/%')
with check (bucket_id = 'business-assets' and name like (select auth.uid())::text || '/%');
