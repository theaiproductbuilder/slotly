import { z } from "zod";

export const businessSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().max(1000),
  address: z.string().trim().max(250),
  phone: z.string().trim().max(40),
  timezone: z.string().min(1).max(80),
  currency: z.enum(["NGN", "USD", "GBP", "EUR"]),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100), description: z.string().trim().max(500),
  duration_minutes: z.coerce.number<number>().int().min(15).max(480),
  price: z.string().trim().refine((value) => value === "" || /^\d+(?:\.\d{1,2})?$/.test(value), "Enter a valid price."),
});

export const bookingSchema = z.object({
  serviceId: z.uuid(), startAt: z.iso.datetime({ offset: true }),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.email().max(254), customerPhone: z.string().trim().max(40),
  customerNotes: z.string().trim().max(1000),
});

export function messageFromError(error: unknown) {
  if (error instanceof z.ZodError) return error.issues[0]?.message ?? "Please check your entries.";
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
