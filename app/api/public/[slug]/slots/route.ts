import { NextResponse, type NextRequest } from "next/server";
import { Temporal } from "@js-temporal/polyfill";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateSlots } from "@/lib/booking/slots";
import { getPublicBusiness } from "@/lib/data";
import type { BlockedTime, WeeklyHours } from "@/lib/types";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const serviceId = request.nextUrl.searchParams.get("service");
    const date = request.nextUrl.searchParams.get("date");
    if (!serviceId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Choose a service and date." }, { status: 400 });
    try { Temporal.PlainDate.from(date); }
    catch { return NextResponse.json({ error: "Choose a valid date." }, { status: 400 }); }
    const publicData = await getPublicBusiness(slug);
    if (!publicData) return NextResponse.json({ error: "Booking page not found." }, { status: 404 });
    const service = publicData.services.find((item) => item.id === serviceId);
    if (!service) return NextResponse.json({ error: "Service unavailable." }, { status: 404 });
    const { business } = publicData;
    const day = Temporal.PlainDate.from(date);
    const dayStart = day.toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
    const dayEnd = day.add({ days: 1 }).toZonedDateTime({ timeZone: business.timezone, plainTime: "00:00" }).toInstant().toString();
    const admin = createAdminClient();
    const [hours, appointments, blocks] = await Promise.all([
      admin.from("availability").select("*").eq("business_id", business.id),
      admin.from("appointments").select("start_at,end_at").eq("business_id", business.id).eq("status", "confirmed").lt("start_at", dayEnd).gt("end_at", dayStart),
      admin.from("blocked_times").select("start_at,end_at").eq("business_id", business.id).lt("start_at", dayEnd).gt("end_at", dayStart),
    ]);
    if (hours.error || appointments.error || blocks.error) throw hours.error ?? appointments.error ?? blocks.error;
    const slots = generateSlots({ date, timezone: business.timezone, hours: hours.data as WeeklyHours[], durationMinutes: service.duration_minutes, appointments: appointments.data ?? [], blockedTimes: blocks.data as BlockedTime[] });
    return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Could not load available times." }, { status: 500 }); }
}
