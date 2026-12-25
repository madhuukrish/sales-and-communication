import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeAvailableSlots } from "../src/server/services/availability";

describe("computeAvailableSlots", () => {
  const fixedNow = new Date("2026-12-28T06:00:00.000Z");

  it("returns empty array when business is closed", () => {
    const slots = computeAvailableSlots({
      dateStr: "2026-12-28",
      dayStartTime: "09:00",
      dayEndTime: "17:00",
      isOpen: false,
      isBlocked: false,
      durationMinutes: 60,
      slotIntervalMinutes: 30,
      bufferMinutes: 0,
      minLeadHours: 0,
      existingRanges: [],
      now: fixedNow,
    });
    assert.equal(slots.length, 0);
  });

  it("returns empty array when date is blocked", () => {
    const slots = computeAvailableSlots({
      dateStr: "2026-12-28",
      dayStartTime: "09:00",
      dayEndTime: "17:00",
      isOpen: true,
      isBlocked: true,
      durationMinutes: 60,
      slotIntervalMinutes: 30,
      bufferMinutes: 0,
      minLeadHours: 0,
      existingRanges: [],
      now: fixedNow,
    });
    assert.equal(slots.length, 0);
  });

  it("marks overlapping slots and buffer windows unavailable", () => {
    const slots = computeAvailableSlots({
      dateStr: "2026-12-28",
      dayStartTime: "09:00",
      dayEndTime: "13:00",
      isOpen: true,
      isBlocked: false,
      durationMinutes: 60,
      slotIntervalMinutes: 30,
      bufferMinutes: 15,
      minLeadHours: 0,
      existingRanges: [
        {
          start: new Date("2026-12-28T10:00:00.000Z"),
          end: new Date("2026-12-28T11:00:00.000Z"),
        },
      ],
      now: fixedNow,
    });

    const byTime = new Map(slots.map((s) => [s.startTime, s.available]));
    // 09:00–10:00 overlaps 15-min pre-buffer (09:45)
    assert.equal(byTime.get("09:00"), false);
    assert.equal(byTime.get("10:00"), false);
    assert.equal(byTime.get("11:00"), false);
    assert.equal(byTime.get("11:30"), true);
    assert.equal(byTime.get("12:00"), true);
  });

  it("enforces minimum lead time", () => {
    const slots = computeAvailableSlots({
      dateStr: "2026-12-28",
      dayStartTime: "09:00",
      dayEndTime: "12:00",
      isOpen: true,
      isBlocked: false,
      durationMinutes: 60,
      slotIntervalMinutes: 60,
      bufferMinutes: 0,
      minLeadHours: 4, // earliest valid start = 10:00
      existingRanges: [],
      now: fixedNow,
    });

    const byTime = new Map(slots.map((s) => [s.startTime, s.available]));
    assert.equal(byTime.get("09:00"), false);
    assert.equal(byTime.get("10:00"), true);
    assert.equal(byTime.get("11:00"), true);
  });
});
