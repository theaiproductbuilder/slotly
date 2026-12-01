import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { createAdminClient } from "@/lib/supabase/admin";
export const metadata: Metadata = { title: "Booking confirmation" };
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ reference?: string }> }) {
  const { slug } = await params;
  const { reference } = await searchParams;
  let found = false;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && reference && /^[A-F0-9]{10}$/.test(reference)) {
    const admin = createAdminClient();
    const { data: business } = await admin.from("businesses").select("id").eq("slug", slug).maybeSingle();
    if (business) {
      const { data: appointment } = await admin.from("appointments").select("id").eq("business_id", business.id).eq("booking_reference", reference).maybeSingle();
      found = Boolean(appointment);
    }
  }
  return <><header className="container site-header"><Brand /></header><main className="container auth-wrap"><div className="card auth-card" style={{ width: "min(100%, 560px)" }}><span className="eyebrow">Booking confirmation</span><h1>{found ? "You're all set" : "No booking to confirm"}</h1><p className="muted">{found ? "Your booking was received. Keep your reference for your records." : "A confirmation appears here after a successful appointment booking."}</p>{found && <div className="notice" style={{ marginBottom: "1.5rem" }}>Reference: <strong>{reference}</strong></div>}<Link href={`/book/${encodeURIComponent(slug)}`} className="button button-secondary">Back to booking page</Link></div></main></>;
}
