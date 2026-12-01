import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPublicBusiness } from "@/lib/data";
import { sendAppointmentEmails } from "@/lib/notifications";
import { bookingSchema } from "@/lib/validation";
import type { Appointment } from "@/lib/types";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (Number(request.headers.get("content-length") ?? 0) > 8192) return NextResponse.json({ error: "Booking details are too large." }, { status: 413 });
    let body: unknown;
    try { body = await request.json(); }
    catch { return NextResponse.json({ error: "Enter valid booking details." }, { status: 400 }); }
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
    const rateSecret = process.env.BOOKING_RATE_LIMIT_SECRET;
    if (!rateSecret || rateSecret.length < 32) return NextResponse.json({ error: "Booking is temporarily unavailable." }, { status: 503 });
    const admin = createAdminClient();
    const ip = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for") ?? "unknown";
    const requestHash = createHmac("sha256", rateSecret).update(ip).digest("hex");
    const { data: allowed, error: rateError } = await admin.rpc("check_booking_rate_limit", { p_request_hash: requestHash });
    if (rateError) throw rateError;
    if (!allowed) return NextResponse.json({ error: "Too many booking attempts. Please try again later." }, { status: 429 });
    const { data, error } = await admin.rpc("book_appointment", {
      p_slug: slug, p_service_id: parsed.data.serviceId, p_start_at: parsed.data.startAt,
      p_customer_name: parsed.data.customerName, p_customer_email: parsed.data.customerEmail,
      p_customer_phone: parsed.data.customerPhone, p_customer_notes: parsed.data.customerNotes,
      p_request_hash: requestHash,
    });
    if (error || !data?.[0]) return NextResponse.json({ error: error?.code === "23P01" ? "That time was just booked. Choose another available time." : error?.message ?? "Could not book this time." }, { status: 409 });
    const booking = data[0] as { appointment_id: string; booking_reference: string };
    try {
      const publicData = await getPublicBusiness(slug);
      if (publicData) {
        const { data: appointment } = await admin.from("appointments").select("*").eq("id", booking.appointment_id).single();
        if (appointment) await sendAppointmentEmails("created", appointment as Appointment, publicData.business);
      }
    } catch (cause) { console.error("Email failed", cause); }
    return NextResponse.json({ reference: booking.booking_reference }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Booking is temporarily unavailable. Please try again." }, { status: 500 }); }
}
