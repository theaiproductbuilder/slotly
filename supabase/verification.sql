-- Run these read-only checks in the cloud Supabase SQL Editor after applying the MVP migration.
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename in ('profiles', 'businesses', 'services', 'availability', 'blocked_times', 'appointments')
order by tablename;

select conname, contype from pg_constraint
where conrelid = 'public.appointments'::regclass and conname = 'no_overlapping_confirmed_appointments';

select
  has_table_privilege('anon', 'public.appointments', 'SELECT') as anon_can_read_appointments,
  has_table_privilege('service_role', 'public.businesses', 'SELECT') as server_can_read_businesses,
  has_table_privilege('service_role', 'public.services', 'SELECT') as server_can_read_services,
  has_function_privilege('anon', 'public.book_appointment(text,uuid,timestamptz,text,text,text,text,text)', 'EXECUTE') as anon_can_book_directly,
  has_function_privilege('service_role', 'public.book_appointment(text,uuid,timestamptz,text,text,text,text,text)', 'EXECUTE') as server_can_book;

select id, public, file_size_limit from storage.buckets where id = 'business-assets';
