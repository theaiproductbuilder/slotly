import Link from "next/link";
import { Temporal } from "@js-temporal/polyfill";
import { requireBusiness } from "@/lib/data";
import type { Appointment } from "@/lib/types";

export default async function Page({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { business, supabase } = await requireBusiness();
  const { week } = await searchParams;
  let selected: Temporal.PlainDate;
  try { selected = week ? Temporal.PlainDate.from(week) : Temporal.Now.zonedDateTimeISO(business.timezone).toPlainDate(); }
  catch { selected = Temporal.Now.zonedDateTimeISO(business.timezone).toPlainDate(); }
  const monday = selected.subtract({ days: selected.dayOfWeek - 1 });
  const end = monday.add({ days: 7 });
  const from = monday.toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const until = end.toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const { data, error } = await supabase.from("appointments").select("*").eq("business_id", business.id).gte("start_at", from).lt("start_at", until).neq("status", "cancelled").order("start_at");
  if (error) throw error;
  const appointments = data as Appointment[];
  const days = Array.from({ length: 7 }, (_, index) => monday.add({ days: index }));
  return <><div className="page-heading"><h1>Calendar</h1><p className="muted">Your week in {business.timezone}.</p></div><div className="calendar-toolbar"><Link className="button button-secondary" href={`/dashboard/calendar?week=${monday.subtract({ days: 7 })}`}>Previous week</Link><strong>{monday.toLocaleString("en-NG", { month: "short", day: "numeric" })} – {end.subtract({ days: 1 }).toLocaleString("en-NG", { month: "short", day: "numeric", year: "numeric" })}</strong><Link className="button button-secondary" href={`/dashboard/calendar?week=${end}`}>Next week</Link></div><div className="calendar-grid">{days.map((day) => { const entries = appointments.filter((item) => Temporal.Instant.from(item.start_at).toZonedDateTimeISO(business.timezone).toPlainDate().equals(day)); return <section className="card calendar-day" key={day.toString()}><h2>{day.toLocaleString("en-NG", { weekday: "short", day: "numeric" })}</h2>{entries.length ? entries.map((item) => <div className="calendar-entry" key={item.id}><strong>{new Intl.DateTimeFormat("en-NG", { timeStyle: "short", timeZone: business.timezone }).format(new Date(item.start_at))}</strong><span>{item.customer_name}</span><small>{item.service_name}</small></div>) : <p className="muted">No appointments</p>}</section>; })}</div>{appointments.length > 0 && <p className="muted" style={{ marginTop: "1rem" }}>Open an appointment in <Link href="/dashboard/appointments" className="text-link">Appointments</Link> to make changes.</p>}</>;
}
