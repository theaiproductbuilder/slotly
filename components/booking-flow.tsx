"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Temporal } from "@js-temporal/polyfill";
import { formatPrice, type PublicBusiness, type Service } from "@/lib/types";

export function BookingFlow({ business, services }: { business: PublicBusiness; services: Service[] }) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [date, setDate] = useState(Temporal.Now.zonedDateTimeISO(business.timezone).toPlainDate().toString());
  const [slots, setSlots] = useState<string[]>([]);
  const [startAt, setStartAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const service = services.find((item) => item.id === serviceId);
  const dates = Array.from({ length: 31 }, (_, index) => Temporal.Now.zonedDateTimeISO(business.timezone).toPlainDate().add({ days: index }).toString());

  useEffect(() => {
    let active = true;
    fetch(`/api/public/${encodeURIComponent(business.slug)}/slots?service=${encodeURIComponent(serviceId)}&date=${date}`, { cache: "no-store" })
      .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body.slots as string[]; })
      .then((result) => { if (active) setSlots(result); })
      .catch((cause) => { if (active) { setSlots([]); setError(cause instanceof Error ? cause.message : "Could not load times."); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [business.slug, date, serviceId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!startAt) return;
    setSubmitting(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/public/${encodeURIComponent(business.slug)}/book`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, startAt, customerName: form.get("name"), customerEmail: form.get("email"), customerPhone: form.get("phone"), customerNotes: form.get("notes") }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not complete booking.");
      router.push(`/book/${encodeURIComponent(business.slug)}/confirmation?reference=${encodeURIComponent(body.reference)}`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not complete booking."); setSubmitting(false); }
  }

  return <form onSubmit={submit} className="booking-layout">
    <div className="booking-main"><section className="card booking-section"><span className="eyebrow">Step 1</span><h2>Select a service</h2><div className="service-options">{services.map((item) => <label className={`service-option ${serviceId === item.id ? "selected" : ""}`} key={item.id}><input type="radio" name="service" value={item.id} checked={serviceId === item.id} onChange={() => { setServiceId(item.id); setStartAt(""); setSlots([]); setLoading(true); setError(""); }} /><span><strong>{item.name}</strong>{item.description && <small>{item.description}</small>}<small>{item.duration_minutes} minutes · {formatPrice(item.price, business.currency)}</small></span></label>)}</div></section>
      <section className="card booking-section"><span className="eyebrow">Step 2</span><h2>Choose a date and time</h2><label className="field">Date<select className="input" value={date} onChange={(event) => { setDate(event.target.value); setStartAt(""); setSlots([]); setLoading(true); setError(""); }}>{dates.map((day) => <option value={day} key={day}>{new Intl.DateTimeFormat("en-NG", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`))}</option>)}</select></label><div className="slot-grid" role="group" aria-label="Available times">{loading ? <p className="muted">Loading available times…</p> : slots.length ? slots.map((slot) => <button type="button" key={slot} className={`slot-button ${startAt === slot ? "selected" : ""}`} aria-pressed={startAt === slot} onClick={() => setStartAt(slot)}>{new Intl.DateTimeFormat("en-NG", { timeStyle: "short", timeZone: business.timezone }).format(new Date(slot))}</button>) : <p className="muted">No open times on this date. Try another day.</p>}</div></section>
      <section className="card booking-section"><span className="eyebrow">Step 3</span><h2>Your details</h2><div className="form-grid"><label className="field">Full name<input className="input" name="name" autoComplete="name" required minLength={2} /></label><label className="field">Email address<input className="input" name="email" type="email" autoComplete="email" required /></label><label className="field">Phone number (optional)<input className="input" name="phone" type="tel" autoComplete="tel" /></label><label className="field">Notes (optional)<textarea className="input" name="notes" rows={3} maxLength={1000} /></label></div></section></div>
    <aside className="card booking-summary"><h2>Your booking</h2><p><strong>{service?.name ?? "Select a service"}</strong><br /><span className="muted">{service?.duration_minutes} minutes · {formatPrice(service?.price ?? null, business.currency)}</span></p><p className="muted">{startAt ? new Intl.DateTimeFormat("en-NG", { dateStyle: "full", timeStyle: "short", timeZone: business.timezone }).format(new Date(startAt)) : "Choose a time to continue"}</p>{error && <div className="notice notice-error" role="alert">{error}</div>}<button className="button" disabled={!startAt || submitting}>{submitting ? "Confirming…" : "Confirm booking"}</button><small className="muted">No account or online payment required. Your details are shared with {business.name} to manage this appointment. <Link className="text-link" href="/privacy">Privacy policy</Link></small></aside>
  </form>;
}
