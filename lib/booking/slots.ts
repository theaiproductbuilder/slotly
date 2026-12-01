import { Temporal } from "@js-temporal/polyfill";
import type { Appointment, BlockedTime, WeeklyHours } from "@/lib/types";

type Interval = Pick<Appointment, "start_at" | "end_at"> | Pick<BlockedTime, "start_at" | "end_at">;

export function intervalsOverlap(startA: number, endA: number, startB: number, endB: number) {
  return startA < endB && endA > startB;
}

export function generateSlots({ date, timezone, hours, durationMinutes, appointments, blockedTimes, now = Temporal.Now.instant() }: {
  date: string; timezone: string; hours: WeeklyHours[]; durationMinutes: number;
  appointments: Interval[]; blockedTimes: Interval[]; now?: Temporal.Instant;
}) {
  const day = Temporal.PlainDate.from(date);
  const rule = hours.find((item) => item.day_of_week === day.dayOfWeek % 7);
  if (!rule?.is_available || durationMinutes <= 0) return [];
  const opening = day.toZonedDateTime({ timeZone: timezone, plainTime: Temporal.PlainTime.from(rule.start_time) });
  const closing = day.toZonedDateTime({ timeZone: timezone, plainTime: Temporal.PlainTime.from(rule.end_time) });
  const busy = [...appointments, ...blockedTimes].map((item) => [Date.parse(item.start_at), Date.parse(item.end_at)] as const);
  const slots: string[] = [];
  const latest = now.add({ seconds: 30 * 24 * 60 * 60 });
  for (let slot = opening.round({ smallestUnit: "minute", roundingIncrement: 15, roundingMode: "ceil" }); Temporal.ZonedDateTime.compare(slot.add({ minutes: durationMinutes }), closing) <= 0; slot = slot.add({ minutes: 15 })) {
    const instant = slot.toInstant();
    if (Temporal.Instant.compare(instant, now) <= 0 || Temporal.Instant.compare(instant, latest) > 0) continue;
    const start = instant.epochMilliseconds;
    const end = slot.add({ minutes: durationMinutes }).toInstant().epochMilliseconds;
    if (!busy.some(([busyStart, busyEnd]) => intervalsOverlap(start, end, busyStart, busyEnd))) slots.push(instant.toString());
  }
  return slots;
}
