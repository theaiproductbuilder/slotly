import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Appointment, BlockedTime, Business, Service, WeeklyHours } from "@/lib/types";

export async function requireOwner() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) redirect("/login");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect("/login");
  return { supabase, userId: data.claims.sub };
}

export async function getOwnerBusiness() {
  const { supabase, userId } = await requireOwner();
  const { data, error } = await supabase.from("businesses").select("*").eq("owner_id", userId).maybeSingle();
  if (error) throw error;
  return { supabase, userId, business: data as Business | null };
}

export async function requireBusiness() {
  const context = await getOwnerBusiness();
  if (!context.business) redirect("/onboarding");
  return { ...context, business: context.business };
}

export async function getBusinessDetails() {
  const { supabase, business } = await requireBusiness();
  const [services, hours, blocks] = await Promise.all([
    supabase.from("services").select("*").eq("business_id", business.id).is("archived_at", null).order("created_at"),
    supabase.from("availability").select("*").eq("business_id", business.id).order("day_of_week"),
    supabase.from("blocked_times").select("*").eq("business_id", business.id).order("start_at"),
  ]);
  if (services.error || hours.error || blocks.error) throw services.error ?? hours.error ?? blocks.error;
  return { business, services: services.data as Service[], hours: hours.data as WeeklyHours[], blocks: blocks.data as BlockedTime[] };
}

export async function getPublicBusiness(slug: string) {
  const admin = createAdminClient();
  const { data: business, error } = await admin.from("businesses").select("id,name,slug,category,description,logo_url,address,phone,timezone,currency,is_published,owner_id").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw error;
  if (!business) return null;
  const { data: services, error: serviceError } = await admin.from("services").select("id,business_id,name,description,duration_minutes,price,is_active,archived_at").eq("business_id", business.id).eq("is_active", true).is("archived_at", null).order("created_at");
  if (serviceError) throw serviceError;
  return { business: business as Business, services: services as Service[] };
}

export async function getAppointment(id: string) {
  const { supabase, business } = await requireBusiness();
  const { data, error } = await supabase.from("appointments").select("*").eq("business_id", business.id).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Appointment | null;
}
