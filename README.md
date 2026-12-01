# Slotly MVP

Slotly is a single Next.js application for service businesses to publish booking pages and manage appointments. The product requirements are in [slotly-prd.md](slotly-prd.md).

## What is implemented

- Email/password sign-up, verification callback, login, logout, and password reset through Supabase Auth.
- Owner-only dashboard with onboarding, business settings, services, working hours, blocked periods, logo upload, publishing controls, appointment management, calendar, and live overview counts.
- Public booking page with service and date selection, time slots in the business time zone, no customer account, and a booking confirmation reference.
- Server-side booking revalidation, a database exclusion constraint against overlapping confirmed appointments, and an hourly booking submission limit.
- Optional Resend integration for new, cancelled, and rescheduled booking emails. It is prepared in code but deferred until a sending domain and account are configured; booking works without it.
- Marketing, privacy, and terms pages.

## Manual cloud setup

No Docker or local database is required.

1. Create or use your **cloud Supabase project**. Run [the MVP migration](supabase/migrations/20261201155632_slotly_mvp.sql) in its SQL Editor, then run [the read-only verification queries](supabase/verification.sql). The migration creates all tables, RLS policies, booking functions, and the `business-assets` Storage bucket. Use a fresh project; this initial migration is not idempotent.
   If you applied the original MVP migration before the service-role grants were added, run [the follow-up grant migration](supabase/migrations/20261201165223_grant_service_role_reads.sql) in the SQL Editor. It fixes `42501 permission denied for table businesses` on public booking pages without opening customer data to anonymous clients.
2. In Supabase Auth URL Configuration, set the site URL to your site (for local development, `http://localhost:3000`) and add `http://localhost:3000/auth/callback` plus your production `/auth/callback` URL to redirect allowlist.
3. Copy `.env.example` to `.env.local`. Fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from Supabase project settings. Fill `SUPABASE_SERVICE_ROLE_KEY` with the **server-only** service role key. Never prefix it with `NEXT_PUBLIC_` or commit `.env.local`.
4. Set `BOOKING_RATE_LIMIT_SECRET` to a private random value of at least 32 characters. The server uses it as an HMAC key to hash an IP address before storing the hourly booking attempt count. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep it server-only; it is not a Supabase key.
5. Run `npm ci` and `npm run dev`. For Vercel, set the same required environment variables in the project settings and deploy this single repository.

### Email notifications later

Leave `RESEND_API_KEY` and `EMAIL_FROM` empty for now. Customers still see a confirmation page and owners still see bookings in the dashboard. When ready, create a Resend account, verify `slotly.org` as a sending domain, then set those variables (for example, `EMAIL_FROM=Slotly <bookings@slotly.org>`). Booking, cancellation, and rescheduling emails will then be attempted; email failure does not undo an appointment.

### Sign-up confirmation emails

These are sent by **Supabase Auth**, independently of the optional Resend integration above. In your cloud project, keep **Authentication → Providers → Email → Confirm email** enabled. Supabase's built-in mailer currently sends only to addresses on the project's organization team and is limited to two emails per hour across the project. For sign-up by customers outside that team, configure custom SMTP in Supabase Auth before launch; it can be any supported SMTP provider and does not require enabling Slotly's appointment emails.

If the app says to check your inbox but no link arrives, try the **Resend confirmation email** button once, check spam, then inspect **Supabase Authentication logs** and the user's confirmation status. A sign-up response without an error does not prove that a message was delivered, and an existing account can produce a deliberately non-specific response. Check that your site's `/auth/callback` URL is allowed as a redirect.

The service-role key is only read in server modules and API routes. Public clients receive only the publishable key. The public booking endpoints return published business details and computed slots; customer contact details remain owner-only.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. After connecting a cloud project, test registration, publishing, simultaneous booking requests for the same slot, owner data isolation, and the mobile flow against that project. Test email delivery after Resend is configured.

## Product limits

The MVP has one owner, one business, and one schedule per account. Payments, multiple staff, SMS, reminders, and customer self-service cancellation are outside the PRD scope. Privacy and terms copy uses the operator and contact information supplied for Slotly; have it reviewed for your actual legal entity and place of business before launch.
