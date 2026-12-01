import type { Metadata } from "next";
import Link from "next/link";
import { Temporal } from "@js-temporal/polyfill";
import { requireBusiness } from "@/lib/data";
import { formatDateTime, type Appointment } from "@/lib/types";
import { CopyLink } from "@/components/copy-link";
export const metadata: Metadata = { title: "Overview" };

export default async function Page() {
  const { business, supabase } = await requireBusiness();
  const now = Temporal.Now.zonedDateTimeISO(business.timezone);
  const today = now.toPlainDate();
  const todayStart = today.toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const tomorrow = today.add({ days: 1 }).toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const month = Temporal.PlainDate.from({ year: today.year, month: today.month, day: 1 });
  const monthStart = month.toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const nextMonth = month.add({ months: 1 }).toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const [todayResult, upcoming, completed, cancelled] = await Promise.all([
    supabase.from("appointments").select("*").eq("business_id", business.id).eq("status", "confirmed").gte("start_at", todayStart).lt("start_at", tomorrow).order("start_at"),
    supabase.from("appointments").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "confirmed").gte("start_at", now.toInstant().toString()),
    supabase.from("appointments").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "completed").gte("start_at", monthStart).lt("start_at", nextMonth),
    supabase.from("appointments").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("status", "cancelled").gte("start_at", monthStart).lt("start_at", nextMonth),
  ]);
  if (todayResult.error || upcoming.error || completed.error || cancelled.error) throw todayResult.error ?? upcoming.error ?? completed.error ?? cancelled.error;
  const todayAppointments = todayResult.data as Appointment[];
  const metrics = [["Today's appointments", todayAppointments.length], ["Upcoming appointments", upcoming.count ?? 0], ["Completed this month", completed.count ?? 0], ["Cancelled this month", cancelled.count ?? 0]] as const;
  return <><div className="page-heading"><h1>Overview</h1><p className="muted">Here&apos;s what&apos;s happening with {business.name}.</p></div><div className="stats-grid">{metrics.map(([label, count]) => <div className="stat-card card" key={label}><span className="muted">{label}</span><strong>{count}</strong></div>)}</div><div className="card content-card" style={{ marginTop: "1.5rem" }}><div className="section-row"><div><h2>Booking link</h2><p className="muted">{business.is_published ? `/book/${business.slug}` : "Publish your page to start accepting bookings."}</p></div>{business.is_published ? <CopyLink path={`/book/${business.slug}`} /> : <Link className="button" href="/dashboard/booking-page">Publish page</Link>}</div></div><section className="content-section"><div className="section-row"><h2>Today&apos;s appointments</h2><Link href="/dashboard/appointments" className="text-link">View all</Link></div>{todayAppointments.length ? <div className="item-list">{todayAppointments.map((item) => <div className="card list-item static-item" key={item.id}><div><strong>{item.customer_name}</strong><small className="muted">{item.service_name}</small></div><span>{formatDateTime(item.start_at, business.timezone)}</span></div>)}</div> : <div className="card empty-card"><h2>A clear day ahead</h2><p className="muted">No appointments scheduled for today.</p></div>}</section></>;
}
