import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { BookingFlow } from "@/components/booking-flow";
import { getPublicBusiness } from "@/lib/data";

export const metadata: Metadata = { title: "Book an appointment" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return <main className="container" style={{ padding: "3rem 0" }}>Booking is not configured yet.</main>;
  const data = await getPublicBusiness(slug);
  if (!data) notFound();
  const { name, category, description, logo_url, address, timezone, currency } = data.business;
  const publicBusiness = { name, slug, category, description, logo_url, address, timezone, currency };
  return <><header className="container site-header"><Brand /></header><main className="container booking-page"><div className="booking-intro">{logo_url && <Image src={logo_url} alt={`${name} logo`} width={72} height={72} className="business-logo" />}<span className="eyebrow">Book online</span><h1>{name}</h1><p className="muted">{category}{address ? ` · ${address}` : ""}</p>{description && <p>{description}</p>}</div><BookingFlow business={publicBusiness} services={data.services} /></main></>;
}
