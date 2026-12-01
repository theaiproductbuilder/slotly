# Product Requirements Document (PRD)
## Appointment Booking Application

**Version:** 1.0  
**Product type:** Web-based SaaS  
**Target audience:** Small service businesses and independent professionals  
**Scope:** Minimum Viable Product (MVP)  
**Platforms:** Desktop and mobile-responsive web application

---

## 1. Product overview

The product is a simple appointment booking and management application that enables service businesses to accept online bookings without the back-and-forth of scheduling through phone calls, messages or WhatsApp.

Businesses can create an account, configure their services and availability, and receive a unique booking link that they can share with customers.

Customers can visit this link, select a service, choose an available date and time, and book an appointment without creating an account.

### Product value proposition

**Let customers book your services while you focus on running your business.**

The entire product revolves around three core actions:

1. **Set up your business:** Configure services, prices and availability.
2. **Share your booking link:** Give customers a dedicated page to book appointments.
3. **Receive and manage bookings:** View upcoming appointments and manage your schedule.

## 2. Problem statement

Small service businesses often manage appointments manually using WhatsApp, phone calls, Instagram DMs and physical notebooks.

This creates several problems:

- Time wasted responding to booking enquiries.
- Conflicting appointments and double bookings.
- Customers having to wait for availability confirmation.
- Poor visibility into upcoming appointments.
- Difficulty managing business hours and service schedules.
- Lack of a professional online booking experience.

The product provides a centralized, accessible and straightforward solution to these problems.

## 3. Product objectives

- Enable a business to publish a booking page in under five minutes.
- Allow customers to complete a booking in under two minutes.
- Prevent overlapping appointments.
- Give business owners a clear view of their appointment schedule.
- Provide a professional, shareable booking experience without requiring technical knowledge.

These are target outcomes for the MVP, not measured performance claims.

## 4. Target users

| User segment | Example use case |
|---|---|
| Barbershops | Haircuts and grooming appointments |
| Hair salons | Hair styling and treatment bookings |
| Beauty professionals | Makeup, nails and lash appointments |
| Consultants | One-on-one consultation sessions |
| Photographers | Photography session bookings |
| Independent professionals | Scheduled client appointments |

## 5. User roles

### Business owner

An authenticated user who owns and manages a business account.

Permissions include managing business information, services, availability, appointments and the public booking page.

### Customer

A public user who wants to book an appointment.

Customers do not need an account. They provide their contact information during the booking process.

### MVP account structure

Each account manages one business, and each business has one appointment schedule.

Multiple staff members, simultaneous appointments, branches and team permissions will not be supported in the MVP.

---

## 6. Core product features

### 6.1 Authentication

Business owners should be able to register and securely access their dashboard.

| Feature | Priority |
|---|---|
| Create an account | P0 |
| Log in | P0 |
| Email verification | P0 |
| Reset password | P0 |
| Log out | P0 |

Registration requires a full name, email address and password.

### 6.2 Business onboarding

After registration, the business owner completes a short onboarding process to configure their booking page.

1. **Business information:** Business name, category, location and booking URL.
2. **Create your first service:** Service name, duration and price.
3. **Set your availability:** Working days, operating hours and time zone.
4. **Publish your booking page:** Receive a unique link and proceed to the dashboard.

The business should be able to update all onboarding information from the dashboard.

### 6.3 Service management

Businesses can create and manage the services customers are allowed to book.

Each service contains:

| Field | Required |
|---|---|
| Service name | Yes |
| Description | No |
| Duration | Yes |
| Price | No |
| Active/inactive status | Yes |

Business owners can add, edit, deactivate and archive services.

Example services:

| Service | Duration | Price |
|---|---:|---:|
| Classic haircut | 30 minutes | ₦5,000 |
| Haircut and beard trim | 45 minutes | ₦8,000 |
| Hair treatment | 60 minutes | ₦15,000 |

Prices are displayed for informational purposes. Customers will not make payments through the application in the MVP.

### 6.4 Availability management

Businesses should be able to define when customers can schedule appointments.

Core functionality includes:

- Selecting working days.
- Setting opening and closing hours for each day.
- Marking specific dates as unavailable.
- Blocking out specific periods for breaks or personal commitments.
- Automatically removing occupied time slots from the booking page.

**Illustrative weekly availability — WAT (UTC+1)**

| Day | Status | Opening | Closing |
|---|---|---|---|
| Monday | Available | 09:00 AM | 05:00 PM |
| Tuesday | Available | 09:00 AM | 05:00 PM |
| Wednesday | Available | 09:00 AM | 05:00 PM |
| Thursday | Available | 09:00 AM | 05:00 PM |
| Friday | Available | 09:00 AM | 05:00 PM |
| Saturday | Available | 09:00 AM | 03:00 PM |
| Sunday | Unavailable | — | — |

### 6.5 Public booking page

Every business receives a unique, shareable booking URL.

Example: `yourapp.com/book/studio-nine`

The booking page displays the business name, logo, description, location, available services, pricing, duration and available appointment times.

Customers should be able to select a service, choose a date and time, provide their information and confirm their booking.

**Illustrative booking page concept**

```text
Studio Nine
Barbershop · Lagos, Nigeria

Select a service
[x] Classic haircut — 30 minutes · ₦5,000
[ ] Haircut and beard trim — 45 minutes · ₦8,000

Choose a date
December 2026 — selected: December 4

Available times
9:00 AM   9:30 AM   [10:00 AM]
11:00 AM  11:30 AM  12:00 PM

[Continue to booking]
```

### 6.6 Appointment management

Business owners can view and manage all appointments through their dashboard.

Each appointment displays the customer name, contact information, selected service, appointment date, time, duration, price, status and optional customer notes.

Supported appointment statuses:

| Status | Description |
|---|---|
| Confirmed | Appointment successfully booked |
| Completed | Service has been delivered |
| Cancelled | Appointment has been cancelled |
| No-show | Customer did not attend |

Appointments are automatically confirmed when a valid time slot is booked. Businesses do not need to manually approve every appointment.

Business owners can view, manually create, reschedule, cancel or mark appointments as completed or no-show.

### 6.7 Dashboard overview

The dashboard provides a quick summary of business activity.

**Illustrative dashboard with sample data**

Overview — Here's what's happening with your business. [Booking link]

| Metric | Value |
|---|---:|
| Today's appointments | 8 |
| Upcoming appointments | 24 |
| Completed this month | 56 |
| Cancelled this month | 3 |

**Today's appointments**

| Customer | Service | Time | Status |
|---|---|---|---|
| Daniel James | Classic haircut | 9:00 AM | Confirmed |
| Michael David | Haircut and beard trim | 10:30 AM | Confirmed |
| Samuel Peters | Hair treatment | 12:00 PM | Confirmed |

### 6.8 Email notifications

The system sends transactional emails for essential appointment events.

| Event | Customer | Business owner |
|---|---|---|
| New appointment | Yes | Yes |
| Appointment cancelled | Yes | Yes |
| Appointment rescheduled | Yes | Yes |

Booking confirmation emails should contain the business name, service, appointment date, time, location and booking reference.

Automated reminders, SMS and WhatsApp notifications are excluded from the initial version.

---

## 7. Information architecture

```mermaid
flowchart TD
 A[Booking application] --> B[Marketing]
 A --> C[Dashboard]
 A --> D[Public booking]
 B --> B1[Homepage]
 B --> B2[Login]
 B --> B3[Sign up]
 B --> B4[Reset password]
 B --> B5[Privacy policy]
 B --> B6[Terms of service]
 C --> C1[Overview]
 C --> C2[Appointments]
 C --> C3[Calendar]
 C --> C4[Services]
 C --> C5[Availability]
 C --> C6[Booking page]
 C --> C7[Settings]
 D --> D1[Select service]
 D --> D2[Select date]
 D --> D3[Select time]
 D --> D4[Customer details]
 D --> D5[Confirmation]
```

The product is divided into three major experiences: the marketing website, the business dashboard and the public customer booking experience.

## 8. Required pages

### 8.1 Marketing website

| Page | Route | Purpose |
|---|---|---|
| Homepage | `/` | Communicate value and drive registration |
| Sign up | `/signup` | Create business account |
| Login | `/login` | Access existing account |
| Forgot password | `/forgot-password` | Request password reset |
| Reset password | `/reset-password` | Create new password |
| Privacy policy | `/privacy` | Explain data handling |
| Terms of service | `/terms` | Define usage terms |

### 8.2 Business application

| Page | Route | Purpose |
|---|---|---|
| Onboarding | `/onboarding` | Initial business configuration |
| Overview | `/dashboard` | Business activity summary |
| Appointments | `/dashboard/appointments` | Manage bookings |
| Calendar | `/dashboard/calendar` | Visual appointment schedule |
| Services | `/dashboard/services` | Manage services |
| Availability | `/dashboard/availability` | Configure working hours |
| Booking page | `/dashboard/booking-page` | Customize and share public page |
| Settings | `/dashboard/settings` | Business and account settings |

Creating services, viewing appointment details and editing appointments can be handled through dialogs or side panels rather than dedicated pages.

### 8.3 Public booking experience

| Page | Route | Purpose |
|---|---|---|
| Booking page | `/book/[slug]` | Complete appointment booking |
| Confirmation | `/book/[slug]/confirmation` | Display booking confirmation |

Service selection, date selection, time selection and customer details should be steps within a single booking experience rather than separate routes.

---

## 9. User flows

### 9.1 Business registration and onboarding

```mermaid
flowchart TD
 A[Marketing website] --> B[Create account]
 B --> C[Verify email]
 C --> D[Enter business information]
 D --> E[Create first service]
 E --> F[Set availability]
 F --> G[Publish booking page]
 G --> H[Business dashboard]
 H --> I[Copy and share booking link]
```

### 9.2 Customer booking flow

```mermaid
flowchart TD
 A[Open booking link] --> B[Select service]
 B --> C[Choose date]
 C --> D[Choose available time]
 D --> E[Enter contact details]
 E --> F[Review booking]
 F --> G{Slot still available?}
 G -->|Yes| H[Create appointment]
 G -->|No| D
 H --> I[Booking confirmation]
 I --> J[Send confirmation emails]
```

Customer information required during booking:

- Full name.
- Email address.
- Phone number, optional.
- Additional notes, optional.

### 9.3 Appointment management flow

```mermaid
flowchart TD
 A[Business dashboard] --> B[Appointments or calendar]
 B --> C[Select appointment]
 C --> D[View appointment details]
 D --> E[Mark completed]
 D --> F[Reschedule]
 D --> G[Cancel appointment]
 D --> H[Mark no-show]
 F --> I[Validate new time slot]
 I --> J[Update appointment]
 G --> K[Release reserved time slot]
 J --> L[Send notification]
 K --> L
```

---

## 10. Database requirements

The MVP requires six core database tables, in addition to the authentication system.

### 10.1 Users / profiles

Stores information about registered business owners.

| Column | Type | Description |
|---|---|---|
| id | UUID, PK | References authenticated user |
| full_name | Text | Owner's full name |
| avatar_url | Text, nullable | Profile image |
| created_at | Timestamp | Registration date |
| updated_at | Timestamp | Last profile update |

Email addresses and passwords are managed through the authentication provider.

### 10.2 Businesses

Stores business information and public booking configuration.

| Column | Type |
|---|---|
| id | UUID, PK |
| owner_id | UUID, FK, unique |
| name | Text |
| slug | Text, unique |
| category | Text |
| description | Text, nullable |
| logo_url | Text, nullable |
| address | Text, nullable |
| phone | Text, nullable |
| timezone | Text |
| currency | Text |
| is_published | Boolean |
| created_at | Timestamp |
| updated_at | Timestamp |

### 10.3 Services

Stores services offered by each business.

| Column | Type |
|---|---|
| id | UUID, PK |
| business_id | UUID, FK |
| name | Text |
| description | Text, nullable |
| duration_minutes | Integer |
| price | Integer, nullable |
| is_active | Boolean |
| archived_at | Timestamp, nullable |
| created_at | Timestamp |
| updated_at | Timestamp |

Prices should be stored in the currency's smallest denomination to avoid floating-point calculation issues.

### 10.4 Availability

Stores recurring weekly working hours.

| Column | Type |
|---|---|
| id | UUID, PK |
| business_id | UUID, FK |
| day_of_week | Integer |
| start_time | Time |
| end_time | Time |
| is_available | Boolean |
| created_at | Timestamp |
| updated_at | Timestamp |

Each business has one availability record per day of the week.

### 10.5 Blocked times

Stores holidays, breaks and other periods when the business cannot receive appointments.

| Column | Type |
|---|---|
| id | UUID, PK |
| business_id | UUID, FK |
| start_at | Timestamptz |
| end_at | Timestamptz |
| reason | Text, nullable |
| created_at | Timestamp |

### 10.6 Appointments

Stores customer bookings and appointment information.

| Column | Type |
|---|---|
| id | UUID, PK |
| business_id | UUID, FK |
| service_id | UUID, FK |
| booking_reference | Text, unique |
| customer_name | Text |
| customer_email | Text |
| customer_phone | Text, nullable |
| customer_notes | Text, nullable |
| service_name | Text |
| duration_minutes | Integer |
| price | Integer, nullable |
| currency | Text |
| start_at | Timestamptz |
| end_at | Timestamptz |
| status | Enum |
| created_at | Timestamp |
| updated_at | Timestamp |

Service information is copied into each appointment so that changing a service's price, name or duration does not affect historical bookings.

A separate customers table is not necessary for the MVP.

### Database relationships

```mermaid
erDiagram
 PROFILES ||--|| BUSINESSES : owns
 BUSINESSES ||--o{ SERVICES : offers
 BUSINESSES ||--o{ AVAILABILITY : defines
 BUSINESSES ||--o{ BLOCKED_TIMES : blocks
 BUSINESSES ||--o{ APPOINTMENTS : receives
 SERVICES ||--o{ APPOINTMENTS : booked_for
```

## 11. Booking logic and business rules

This is the most important functional component of the application.

### 11.1 Time slot generation

Available time slots are generated dynamically using the business's working hours, selected service duration, existing appointments and blocked periods.

The MVP will use a fixed 15-minute interval for possible appointment start times.

For example, a business operates from 9 AM to 12 PM and offers a 30-minute service. An existing appointment occupies 10 AM to 10:30 AM.

| Start time | Availability |
|---|---|
| 9:00 AM | Available |
| 9:15 AM | Available |
| 9:30 AM | Available |
| 9:45 AM | Unavailable — overlaps booking |
| 10:00 AM | Unavailable — occupied |
| 10:15 AM | Unavailable — occupied |
| 10:30 AM | Available |
| 10:45 AM | Available |
| 11:00 AM | Available |
| 11:15 AM | Available |
| 11:30 AM | Available |
| 11:45 AM | Unavailable — exceeds closing time |

### 11.2 Booking rules

| Rule | Behaviour |
|---|---|
| Past appointments | Cannot be booked |
| Unavailable days | Cannot be selected |
| Existing appointments | Cannot overlap |
| Closing hours | Appointment must finish before or at closing time |
| Inactive services | Cannot receive new bookings |
| Unpublished business | Public bookings are disabled |
| Cancelled appointments | Release their reserved time slot |
| Booking window | Up to 30 days in advance |
| Time zones | Display using the business's configured time zone |

### 11.3 Double-booking prevention

The system must not rely solely on frontend availability checks.

When a customer confirms an appointment, the backend must validate the selected slot again. The database must also enforce non-overlapping confirmed appointments for the same business using a transactional booking operation and an appropriate exclusion constraint.

If two customers attempt to book the same slot simultaneously, only one booking should succeed.

The other customer should receive a message asking them to select another available time.

### 11.4 Booking page publishing

A booking page can only be published when the business has valid business information, at least one active service and at least one available working day.

---

## 12. Marketing website requirements

The marketing website should be a single, well-designed landing page focused on communicating the product's value and converting visitors into registered businesses.

### Homepage structure

**Illustrative landing page wireframe**

```text
[Brand]                         [Log in] [Get started]

              ONLINE APPOINTMENT BOOKING

             Less scheduling. More business.

 Let customers book your services online, without the
               endless calls and messages.

             [Create your booking page]
             No technical skills required.

          [Product preview: appointments calendar]
                   Mon Tue Wed Thu Fri

              Built for service businesses
       Salons · Barbers · Consultants · Professionals

           Get booked in three simple steps
           Set up → Share link → Get booked

               Your business. Your schedule.
           Start accepting appointments online.
                       [Get started]
```

### Required website sections

| Section | Content |
|---|---|
| Navigation | Logo, features, how it works, login and CTA |
| Hero | Value proposition, supporting copy, CTA and product preview |
| Target audience | Types of businesses that can use the product |
| How it works | Three-step explanation |
| Features | Booking page, scheduling and appointment management |
| Product showcase | Dashboard and customer booking previews |
| FAQ | Common questions about the product |
| Final CTA | Encourage business registration |
| Footer | Navigation, contact and legal links |

A blog, pricing page, testimonials and separate industry landing pages are not required for the MVP. Testimonials should only be added when genuine customer feedback is available.

---

## 13. Technical architecture

### Recommended technology stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend and backend application |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| shadcn/ui | UI component foundation |
| Supabase | PostgreSQL database and authentication |
| Supabase Storage | Business logos and profile images |
| Resend | Transactional emails |
| React Hook Form + Zod | Forms and validation |
| date-fns | Date and time manipulation |
| Vercel | Hosting and deployment |

### System architecture

```mermaid
flowchart TD
 A[Business owner — Authenticated] --> C[Next.js application: Marketing, Dashboard, Booking page]
 B[Customer — Public access] --> C
 C --> D[Supabase — Auth + Database]
 C --> E[Storage — Business assets]
 C --> F[Resend — Email notifications]
```

The marketing website, dashboard and public booking page should exist within a single Next.js application and repository. Separate applications or microservices are unnecessary.

## 14. Backend operations

The following represents the essential backend operations. They can be implemented using server actions, route handlers or secure database functions.

| Operation | Access |
|---|---|
| Create business | Authenticated |
| Update business | Business owner |
| Publish/unpublish booking page | Business owner |
| Create/edit/archive service | Business owner |
| Update availability | Business owner |
| Create/remove blocked time | Business owner |
| Retrieve business booking information | Public |
| Retrieve available time slots | Public |
| Create appointment | Public / Business owner |
| Retrieve appointments | Business owner |
| Reschedule appointment | Business owner |
| Cancel appointment | Business owner |
| Update appointment status | Business owner |
| Send transactional emails | Server only |

## 15. Security and data protection

All business data must be isolated between accounts.

The application must implement:

- Row Level Security (RLS) on business-related database tables.
- Authentication and authorization checks for protected operations.
- Server-side validation of all booking requests.
- Rate limiting for public booking submissions.
- Secure storage of API keys and environment variables.
- Restricted access to customer names, emails and phone numbers.
- Database-level protection against overlapping appointments.

Public users should only have access to published business information, active services and computed availability. They must never be able to retrieve another customer's appointment or contact information.

Email delivery failures should not invalidate successfully created appointments.

---

## 16. Implementation plan

The product should be implemented progressively, with each phase establishing the foundation for the next.

| Phase | Title | Implementation | Deliverable |
|---|---|---|---|
| 01 | Project foundation | Set up Next.js, design tokens, reusable components, Supabase, environment variables and application layouts. | Working application foundation |
| 02 | Database and authentication | Create database tables, relationships, constraints, security policies, registration, login and protected routes. | Secure account system |
| 03 | Business onboarding | Implement business creation, unique booking slugs, first service creation, availability setup and publishing. | A configured business account |
| 04 | Business management | Build service management, availability management, blocked times, booking page settings and account settings. | Configurable business operations |
| 05 | Public booking system | Build the public page, service selection, dynamic time slots, customer information form and transactional booking logic. | Functional end-to-end booking |
| 06 | Appointment management | Build appointment lists, filtering, calendar views, manual bookings, rescheduling, cancellation and status updates. | Complete appointment management |
| 07 | Dashboard and notifications | Connect real dashboard statistics, upcoming appointments, shareable links and transactional email notifications. | Complete business experience |
| 08 | Marketing website | Build the landing page using actual product screenshots, responsive sections and registration CTAs. | Customer acquisition website |
| 09 | Testing and deployment | Test all user flows, database security, concurrent booking requests, responsiveness and production deployment. | Production-ready MVP |

## 17. Non-functional requirements

| Requirement | Expectation |
|---|---|
| Responsiveness | All pages work on mobile, tablet and desktop |
| Accessibility | Accessible forms, labels, keyboard navigation and contrast |
| Performance | Fast-loading public booking pages |
| Loading states | Skeletons and appropriate feedback |
| Empty states | Helpful guidance when no records exist |
| Error handling | Clear, actionable error messages |
| Data integrity | No invalid or overlapping active bookings |
| Reliability | Bookings persist even if email delivery fails |
| SEO | Marketing website has metadata and social sharing previews |

## 18. Out of scope

To prevent unnecessary complexity, the following features will not be included in the MVP:

- Online payments and deposits.
- Subscription billing.
- Multiple staff members and staff scheduling.
- Multiple business locations.
- Customer accounts and portals.
- Customer self-service cancellation and rescheduling.
- Google Calendar integration.
- SMS and WhatsApp notifications.
- Automated appointment reminders.
- Advanced reporting and analytics.
- Reviews and ratings.
- Custom domains.
- Marketplace or business discovery.
- Loyalty programs.
- Recurring appointments.
- Native mobile applications.
- Dedicated platform administration dashboard.

These features can be evaluated after validating the core booking experience.

## 19. MVP acceptance criteria

**MVP release checklist — 0 of 15 completed**

- [ ] Business owners can register and log in.
- [ ] Businesses can complete onboarding and publish a booking page.
- [ ] Businesses can create, edit and archive services.
- [ ] Businesses can configure working hours and blocked periods.
- [ ] Every business has a unique public booking URL.
- [ ] Customers can book without creating an account.
- [ ] Available time slots reflect service duration and existing bookings.
- [ ] Concurrent booking requests cannot create overlapping appointments.
- [ ] Appointments appear immediately in the business dashboard.
- [ ] Businesses can manually create, reschedule and cancel appointments.
- [ ] Businesses can mark appointments as completed or no-show.
- [ ] Confirmation and appointment update emails are delivered.
- [ ] Business data is securely isolated between accounts.
- [ ] The marketing website and application work on mobile and desktop.
- [ ] All essential user flows work in production.

## 20. Success metrics

| Metric | What it measures |
|---|---|
| Registered businesses | Initial product adoption |
| Onboarding completion rate | Ease of business setup |
| Published booking pages | Activated businesses |
| Booking conversion rate | Effectiveness of booking experience |
| Appointments per business | Actual product usage |
| Weekly active businesses | Retention |
| Booking conflict rate | Scheduling reliability |

## 21. Product design direction

The application should feel modern, minimal, professional and approachable.

The dashboard should prioritize usability over decorative elements. The public booking page should prioritize mobile usability and a frictionless booking experience, since many customers will open booking links directly from WhatsApp, Instagram or other messaging platforms.

Use a light-mode interface, neutral backgrounds, a consistent typography system, clear visual hierarchy and a single primary accent colour.

---

## 22. Final scope summary

The complete MVP consists of:

| Count | Scope |
|---:|---|
| 3 | Core product experiences |
| 2 | User roles |
| 6 | Core database tables |
| 1 | Unified codebase |

**Assumptions and decisions:** I have deliberately scoped the product to one business, one schedule and one owner per account, with automatic booking confirmation, a 30-day booking window, 15-minute scheduling intervals and email-only notifications. The product name, brand identity and monetization model remain undecided.

The fundamental goal is to build a product where a business can register, configure its services, share a link and start receiving appointments on the same day.

Everything else is secondary.
