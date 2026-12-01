"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Temporal } from "@js-temporal/polyfill";
import { getAppointment, getOwnerBusiness, requireBusiness } from "@/lib/data";
import { sendAppointmentEmails } from "@/lib/notifications";
import { businessSchema, messageFromError, serviceSchema } from "@/lib/validation";
import { generateSlots } from "@/lib/booking/slots";
import type { Appointment, BlockedTime, Service, WeeklyHours } from "@/lib/types";

function fail(path: string, message: string): never { redirect(`${path}?error=${encodeURIComponent(message)}`); }
function done(path: string, message: string): never { redirect(`${path}?success=${encodeURIComponent(message)}`); }
function value(form: FormData, key: string) { return String(form.get(key) ?? ""); }
function timestamp(local: string, timezone: string) {
  return Temporal.PlainDateTime.from(local).toZonedDateTime(timezone).toInstant().toString();
}

export async function saveBusiness(form: FormData) {
  const path = value(form, "source") === "settings" ? "/dashboard/settings" : "/onboarding";
  const parsed = businessSchema.safeParse(Object.fromEntries(["name", "slug", "category", "description", "address", "phone", "timezone", "currency"].map((key) => [key, value(form, key)])));
  if (!parsed.success) fail(path, messageFromError(parsed.error));
  try { new Intl.DateTimeFormat("en", { timeZone: parsed.data.timezone }); }
  catch { fail(path, "Choose a valid time zone."); }
  const { supabase, userId, business } = await getOwnerBusiness();
  if (!business) {
    const { data: profile } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
    if (!profile) {
      const { data: user } = await supabase.auth.getUser();
      const fullName = String(user.user?.user_metadata?.full_name ?? "Business owner").trim();
      const created = await supabase.from("profiles").insert({ id: userId, full_name: fullName.length >= 2 ? fullName : "Business owner" });
      if (created.error && created.error.code !== "23505") fail(path, created.error.message);
    }
  }
  const payload = { ...parsed.data, description: parsed.data.description || null, address: parsed.data.address || null, phone: parsed.data.phone || null };
  const result = business
    ? await supabase.from("businesses").update(payload).eq("id", business.id).eq("owner_id", userId)
    : await supabase.from("businesses").insert({ ...payload, owner_id: userId });
  if (result.error) fail(path, result.error.code === "23505" ? "That booking URL is already taken." : result.error.message);
  revalidatePath("/dashboard"); revalidatePath("/onboarding");
  done(path, "Business details saved.");
}

export async function saveService(form: FormData) {
  const path = value(form, "source") === "onboarding" ? "/onboarding" : "/dashboard/services";
  const parsed = serviceSchema.safeParse({ name: value(form, "name"), description: value(form, "description"), duration_minutes: value(form, "duration_minutes"), price: value(form, "price") });
  if (!parsed.success) fail(path, messageFromError(parsed.error));
  const { supabase, business } = await requireBusiness();
  const id = value(form, "id");
  const payload = { name: parsed.data.name, description: parsed.data.description || null, duration_minutes: parsed.data.duration_minutes, price: parsed.data.price === "" ? null : Math.round(Number(parsed.data.price) * 100) };
  const result = id
    ? await supabase.from("services").update(payload).eq("id", id).eq("business_id", business.id)
    : await supabase.from("services").insert({ ...payload, business_id: business.id });
  if (result.error) fail(path, result.error.message);
  revalidatePath("/dashboard/services"); revalidatePath("/onboarding");
  done(path, id ? "Service updated." : "Service added.");
}

export async function setServiceState(form: FormData) {
  const { supabase, business } = await requireBusiness();
  const id = value(form, "id");
  const intent = value(form, "intent");
  const payload = intent === "archive" ? { archived_at: new Date().toISOString(), is_active: false } : { is_active: intent === "activate" };
  const { error } = await supabase.from("services").update(payload).eq("id", id).eq("business_id", business.id);
  if (error) fail("/dashboard/services", error.message);
  revalidatePath("/dashboard/services");
  done("/dashboard/services", "Service updated.");
}

export async function saveAvailability(form: FormData) {
  const path = value(form, "source") === "onboarding" ? "/onboarding" : "/dashboard/availability";
  const { supabase, business } = await requireBusiness();
  const rows = Array.from({ length: 7 }, (_, day) => {
    const start = value(form, `start_${day}`) || "09:00";
    const end = value(form, `end_${day}`) || "17:00";
    return { business_id: business.id, day_of_week: day, start_time: start, end_time: end, is_available: form.has(`enabled_${day}`) };
  });
  if (rows.some((row) => !/^\d{2}:\d{2}$/.test(row.start_time) || !/^\d{2}:\d{2}$/.test(row.end_time) || row.start_time >= row.end_time)) fail(path, "Each day needs valid opening and closing hours.");
  const { error } = await supabase.from("availability").upsert(rows, { onConflict: "business_id,day_of_week" });
  if (error) fail(path, error.message);
  revalidatePath("/dashboard/availability"); revalidatePath("/onboarding");
  done(path, "Working hours saved.");
}

export async function addBlockedTime(form: FormData) {
  const { supabase, business } = await requireBusiness();
  let start: string, end: string;
  try { start = timestamp(value(form, "start"), business.timezone); end = timestamp(value(form, "end"), business.timezone); }
  catch { fail("/dashboard/availability", "Enter valid start and end times."); }
  if (Date.parse(start) >= Date.parse(end)) fail("/dashboard/availability", "The end must be after the start.");
  const { error } = await supabase.from("blocked_times").insert({ business_id: business.id, start_at: start, end_at: end, reason: value(form, "reason").trim().slice(0, 200) || null });
  if (error) fail("/dashboard/availability", error.message);
  revalidatePath("/dashboard/availability");
  done("/dashboard/availability", "Time blocked.");
}

export async function removeBlockedTime(form: FormData) {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("blocked_times").delete().eq("id", value(form, "id")).eq("business_id", business.id);
  if (error) fail("/dashboard/availability", error.message);
  revalidatePath("/dashboard/availability");
  done("/dashboard/availability", "Blocked time removed.");
}

export async function setPublished(form: FormData) {
  const { supabase, business } = await requireBusiness();
  const publish = value(form, "intent") === "publish";
  if (publish) {
    const [services, hours] = await Promise.all([
      supabase.from("services").select("id").eq("business_id", business.id).eq("is_active", true).is("archived_at", null).limit(1),
      supabase.from("availability").select("id").eq("business_id", business.id).eq("is_available", true).limit(1),
    ]);
    if (!business.name || !business.category || !business.slug || !services.data?.length || !hours.data?.length) fail("/dashboard/booking-page", "Add business details, an active service, and working hours before publishing.");
  }
  const { error } = await supabase.from("businesses").update({ is_published: publish }).eq("id", business.id);
  if (error) fail("/dashboard/booking-page", error.message);
  revalidatePath("/dashboard/booking-page"); revalidatePath(`/book/${business.slug}`);
  done("/dashboard/booking-page", publish ? "Booking page published." : "Booking page unpublished.");
}

export async function uploadLogo(form: FormData) {
  const path = "/dashboard/booking-page";
  const { supabase, userId, business } = await requireBusiness();
  const file = form.get("logo");
  if (!(file instanceof File) || !file.size || file.size > 2 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) fail(path, "Choose a PNG, JPEG, or WebP image under 2 MB.");
  const extension = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
  const key = `${userId}/${business.id}/logo.${extension}`;
  const { error } = await supabase.storage.from("business-assets").upload(key, file, { upsert: true, contentType: file.type });
  if (error) fail(path, error.message);
  const { data } = supabase.storage.from("business-assets").getPublicUrl(key);
  const update = await supabase.from("businesses").update({ logo_url: `${data.publicUrl}?v=${Date.now()}` }).eq("id", business.id);
  if (update.error) fail(path, update.error.message);
  revalidatePath(path); revalidatePath(`/book/${business.slug}`);
  done(path, "Logo updated.");
}

export async function saveProfile(form: FormData) {
  const path = "/dashboard/settings";
  const { supabase, userId } = await getOwnerBusiness();
  const fullName = value(form, "full_name").trim();
  if (fullName.length < 2 || fullName.length > 100) fail(path, "Enter your full name.");
  const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", userId);
  if (error) fail(path, error.message);
  revalidatePath(path);
  done(path, "Account details saved.");
}

async function openSlot(businessId: string, service: Service, startAt: string, excludeId?: string) {
  const { supabase, business } = await requireBusiness();
  const date = Temporal.Instant.from(startAt).toZonedDateTimeISO(business.timezone).toPlainDate().toString();
  const dayStart = Temporal.PlainDate.from(date).toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const dayEnd = Temporal.PlainDate.from(date).add({ days: 1 }).toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
  const [hours, appointments, blocks] = await Promise.all([
    supabase.from("availability").select("*").eq("business_id", businessId),
    supabase.from("appointments").select("id,start_at,end_at").eq("business_id", businessId).eq("status", "confirmed").lt("start_at", dayEnd).gt("end_at", dayStart),
    supabase.from("blocked_times").select("start_at,end_at").eq("business_id", businessId).lt("start_at", dayEnd).gt("end_at", dayStart),
  ]);
  if (hours.error || appointments.error || blocks.error) throw hours.error ?? appointments.error ?? blocks.error;
  return generateSlots({ date, timezone: business.timezone, hours: hours.data as WeeklyHours[], durationMinutes: service.duration_minutes, appointments: (appointments.data ?? []).filter((item) => item.id !== excludeId), blockedTimes: blocks.data as BlockedTime[] }).includes(startAt);
}

export async function createManualAppointment(form: FormData) {
  const path = "/dashboard/appointments";
  const { supabase, business } = await requireBusiness();
  const serviceId = value(form, "service_id");
  const { data: service, error: serviceError } = await supabase.from("services").select("*").eq("business_id", business.id).eq("id", serviceId).eq("is_active", true).is("archived_at", null).maybeSingle();
  if (serviceError || !service) fail(path, "Choose an active service.");
  let startAt: string;
  try { startAt = timestamp(value(form, "start_at"), business.timezone); }
  catch { fail(path, "Choose a valid date and time."); }
  if (!(await openSlot(business.id, service as Service, startAt))) fail(path, "That time is unavailable.");
  const name = value(form, "customer_name").trim(); const email = value(form, "customer_email").trim().toLowerCase();
  if (name.length < 2 || name.length > 120 || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email) || value(form, "customer_phone").length > 40 || value(form, "customer_notes").length > 1000) fail(path, "Enter valid customer details.");
  const endAt = Temporal.Instant.from(startAt).add({ seconds: service.duration_minutes * 60 }).toString();
  const { data, error } = await supabase.from("appointments").insert({
    business_id: business.id, service_id: service.id, booking_reference: crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase(),
    customer_name: name, customer_email: email, customer_phone: value(form, "customer_phone") || null,
    customer_notes: value(form, "customer_notes") || null, service_name: service.name,
    duration_minutes: service.duration_minutes, price: service.price, currency: business.currency,
    start_at: startAt, end_at: endAt, status: "confirmed",
  }).select("*").single();
  if (error || !data) fail(path, error?.code === "23P01" ? "That slot was just booked." : error?.message ?? "Could not create appointment.");
  try { await sendAppointmentEmails("created", data as Appointment, business); } catch (error) { console.error("Email failed", error); }
  revalidatePath(path); revalidatePath("/dashboard/calendar"); revalidatePath("/dashboard");
  done(path, "Appointment created.");
}

export async function changeAppointment(form: FormData) {
  const path = "/dashboard/appointments";
  const { supabase, business } = await requireBusiness();
  const appointment = await getAppointment(value(form, "id"));
  if (!appointment) fail(path, "Appointment not found.");
  const intent = value(form, "intent");
  let payload: Record<string, string>;
  let emailEvent: "cancelled" | "rescheduled" | null = null;
  if (intent === "reschedule") {
    if (appointment.status !== "confirmed") fail(path, "Only confirmed appointments can be rescheduled.");
    let startAt: string;
    try { startAt = timestamp(value(form, "start_at"), business.timezone); }
    catch { fail(path, "Choose a valid date and time."); }
    const { data: service } = await supabase.from("services").select("*").eq("id", appointment.service_id).eq("business_id", business.id).maybeSingle();
    if (!service || !(await openSlot(business.id, { ...service, duration_minutes: appointment.duration_minutes } as Service, startAt, appointment.id))) fail(path, "That time is unavailable.");
    payload = { start_at: startAt, end_at: Temporal.Instant.from(startAt).add({ seconds: appointment.duration_minutes * 60 }).toString() };
    emailEvent = "rescheduled";
  } else {
    if (!["completed", "cancelled", "no_show"].includes(intent)) fail(path, "Invalid appointment action.");
    if (appointment.status !== "confirmed") fail(path, "This appointment is already closed.");
    payload = { status: intent }; emailEvent = intent === "cancelled" ? "cancelled" : null;
  }
  const { data, error } = await supabase.from("appointments").update(payload).eq("id", appointment.id).eq("business_id", business.id).eq("status", "confirmed").select("*").single();
  if (error || !data) fail(path, error?.code === "23P01" ? "That slot was just booked." : error?.message ?? "Could not update appointment.");
  if (emailEvent) { try { await sendAppointmentEmails(emailEvent, data as Appointment, business); } catch (error) { console.error("Email failed", error); } }
  revalidatePath(path); revalidatePath("/dashboard/calendar"); revalidatePath("/dashboard");
  done(path, "Appointment updated.");
}
