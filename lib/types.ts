export type Business = {
  id: string; owner_id: string; name: string; slug: string; category: string;
  description: string | null; logo_url: string | null; address: string | null;
  phone: string | null; timezone: string; currency: string; is_published: boolean;
};
export type PublicBusiness = Pick<Business, "name" | "slug" | "category" | "description" | "logo_url" | "address" | "timezone" | "currency">;
export type Service = {
  id: string; business_id: string; name: string; description: string | null;
  duration_minutes: number; price: number | null; is_active: boolean; archived_at: string | null;
};
export type WeeklyHours = {
  id: string; business_id: string; day_of_week: number; start_time: string;
  end_time: string; is_available: boolean;
};
export type BlockedTime = { id: string; business_id: string; start_at: string; end_at: string; reason: string | null };
export type Appointment = {
  id: string; business_id: string; service_id: string; booking_reference: string;
  customer_name: string; customer_email: string; customer_phone: string | null;
  customer_notes: string | null; service_name: string; duration_minutes: number;
  price: number | null; currency: string; start_at: string; end_at: string;
  status: "confirmed" | "completed" | "cancelled" | "no_show";
};

export const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function formatPrice(price: number | null, currency: string) {
  if (price === null) return "Price on request";
  return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 2 }).format(price / 100);
}

export function formatDateTime(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: timezone }).format(new Date(iso));
}
