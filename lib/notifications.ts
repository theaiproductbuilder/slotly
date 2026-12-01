import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateTime, formatPrice, type Appointment, type Business } from "@/lib/types";

type Event = "created" | "cancelled" | "rescheduled";

export async function sendAppointmentEmails(event: Event, appointment: Appointment, business: Business) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return;
  const admin = createAdminClient();
  const { data } = await admin.auth.admin.getUserById(business.owner_id);
  const recipients = [appointment.customer_email, data.user?.email].filter((email): email is string => Boolean(email));
  const action = event === "created" ? "confirmed" : event;
  const subject = `${business.name}: appointment ${action} (${appointment.booking_reference})`;
  const details = [
    `Booking reference: ${appointment.booking_reference}`,
    `Service: ${appointment.service_name}`,
    `Date and time: ${formatDateTime(appointment.start_at, business.timezone)} (${business.timezone})`,
    `Duration: ${appointment.duration_minutes} minutes`,
    `Price: ${formatPrice(appointment.price, appointment.currency)}`,
    `Location: ${business.address || "Contact the business for details"}`,
  ].join("\n");
  await Promise.allSettled(recipients.map(async (to) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ from, to: [to], subject, text: `Your appointment has been ${action}.\n\n${details}` }),
    });
    if (!response.ok) console.error("Appointment email failed", response.status);
  }));
}
