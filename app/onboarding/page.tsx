import Link from "next/link";
import { Brand } from "@/components/brand";
import { BusinessForm } from "@/components/business-form";
import { ServiceForm } from "@/components/service-form";
import { HoursForm } from "@/components/hours-form";
import { Feedback } from "@/components/feedback";
import { getOwnerBusiness } from "@/lib/data";
import { setPublished } from "@/app/actions";
import type { Service, WeeklyHours } from "@/lib/types";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const { business, supabase } = await getOwnerBusiness();
  const { error, success } = await searchParams;
  const [services, hours] = business ? await Promise.all([
    supabase.from("services").select("*").eq("business_id", business.id).is("archived_at", null),
    supabase.from("availability").select("*").eq("business_id", business.id),
  ]) : [{ data: [] }, { data: [] }];
  const activeServices = (services.data as Service[]).filter((item) => item.is_active);
  const hasHours = (hours.data as WeeklyHours[]).some((item) => item.is_available);
  return <><header className="container site-header"><Brand /><Link href="/dashboard" className="button button-secondary">Dashboard</Link></header><main className="container onboarding-page"><div className="page-heading"><span className="eyebrow">Business setup</span><h1>Get ready to take bookings</h1><p className="muted">Complete these steps, then publish your page and share the link.</p></div><Feedback error={error} success={success} /><div className="onboarding-stack"><section className="card content-card"><span className="eyebrow">Step 1</span><h2>Business details</h2><BusinessForm business={business} source="onboarding" /></section>{business && <><section className="card content-card"><span className="eyebrow">Step 2</span><h2>Your services</h2><p className="muted">{activeServices.length ? `${activeServices.length} active service${activeServices.length === 1 ? "" : "s"} ready to book.` : "Add your first service."}</p><ServiceForm source="onboarding" /></section><section className="card content-card"><span className="eyebrow">Step 3</span><h2>Working hours</h2><p className="muted">Times are displayed in {business.timezone}.</p><HoursForm hours={hours.data as WeeklyHours[]} source="onboarding" /></section><section className="card content-card"><span className="eyebrow">Step 4</span><h2>Publish your booking page</h2><p className="muted">Your link: <strong>/book/{business.slug}</strong></p><form action={setPublished}><input type="hidden" name="intent" value="publish" /><button className="button" disabled={!activeServices.length || !hasHours || business.is_published}>{business.is_published ? "Page is live" : "Publish booking page"}</button></form>{business.is_published && <p><Link className="text-link" href={`/book/${business.slug}`}>View booking page</Link></p>}</section></>}</div></main></>;
}
