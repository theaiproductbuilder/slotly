import { describe, expect, it } from "vitest";
import { Temporal } from "@js-temporal/polyfill";
import { generateSlots, intervalsOverlap } from "./slots";
import type { WeeklyHours } from "../types";

const hours: WeeklyHours[] = [{ id: "h", business_id: "b", day_of_week: 5, start_time: "09:00", end_time: "12:00", is_available: true }];
const now = Temporal.Instant.from("2026-12-03T00:00:00Z");
const base = { date: "2026-12-04", timezone: "Africa/Lagos", hours, durationMinutes: 30, now };

describe("booking slots", () => {
  it("allows adjacent appointments but rejects every overlapping start", () => {
    const slots = generateSlots({ ...base, appointments: [{ start_at: "2026-12-04T09:00:00Z", end_at: "2026-12-04T09:30:00Z" }], blockedTimes: [] });
    const local = slots.map((slot) => Temporal.Instant.from(slot).toZonedDateTimeISO("Africa/Lagos").toPlainTime().toString().slice(0, 5));
    expect(local).toEqual(["09:00", "09:15", "09:30", "10:30", "10:45", "11:00", "11:15", "11:30"]);
  });

  it("removes blocked periods and slots beyond closing", () => {
    const slots = generateSlots({ ...base, appointments: [], blockedTimes: [{ start_at: "2026-12-04T09:00:00Z", end_at: "2026-12-04T09:45:00Z" }] });
    const local = slots.map((slot) => Temporal.Instant.from(slot).toZonedDateTimeISO("Africa/Lagos").toPlainTime().toString().slice(0, 5));
    expect(local).not.toContain("10:00");
    expect(local).toContain("10:45");
    expect(local).not.toContain("11:45");
  });

  it("returns no slots on unavailable days or beyond the booking window", () => {
    expect(generateSlots({ ...base, hours: [{ ...hours[0], is_available: false }], appointments: [], blockedTimes: [] })).toEqual([]);
    expect(generateSlots({ ...base, date: "2027-01-15", appointments: [], blockedTimes: [] })).toEqual([]);
  });

  it("uses half-open intervals", () => {
    expect(intervalsOverlap(0, 30, 30, 60)).toBe(false);
    expect(intervalsOverlap(0, 30, 29, 60)).toBe(true);
  });

  it("rounds opening time up to the next quarter hour", () => {
    const slots = generateSlots({ ...base, hours: [{ ...hours[0], start_time: "09:10" }], appointments: [], blockedTimes: [] });
    expect(Temporal.Instant.from(slots[0]).toZonedDateTimeISO("Africa/Lagos").toPlainTime().toString().slice(0, 5)).toBe("09:15");
  });
});
