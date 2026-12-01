-- Apply this once to an existing Slotly cloud project that already ran the MVP migration.
-- The service role bypasses RLS but still needs explicit Data API table grants.
grant usage on schema public to service_role;
grant select on public.profiles, public.businesses, public.services, public.availability, public.blocked_times, public.appointments to service_role;
