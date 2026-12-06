import { describe, it, expect } from "vitest";
import type { Session } from "@/types";
import { lastNDays, streak, todaySummary } from "@/lib/stats";

const NOW = new Date("2026-03-10T18:00:00");

function session(overrides: Partial<Session>): Session {
  return {
    id: Math.random().toString(36),
    mode: "focus",
    minutes: 25,
    completedAt: NOW.getTime(),
    ...overrides,
  };
}

function at(year: number, month: number, day: number, hour = 12): number {
  return new Date(year, month - 1, day, hour).getTime();
}

describe("todaySummary", () => {
  it("counts only today's sessions", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 10, 9) }),
      session({ completedAt: at(2026, 3, 10, 14), minutes: 15 }),
      session({ mode: "shortBreak", minutes: 5, completedAt: at(2026, 3, 10, 15) }),
      session({ completedAt: at(2026, 3, 9, 20) }),
    ];
    expect(todaySummary(sessions, NOW)).toEqual({
      focusCount: 2,
      focusMinutes: 40,
      breakMinutes: 5,
    });
  });

  it("is zero with no sessions", () => {
    expect(todaySummary([], NOW)).toEqual({ focusCount: 0, focusMinutes: 0, breakMinutes: 0 });
  });
});

describe("streak", () => {
  it("counts consecutive days ending today", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 10) }),
      session({ completedAt: at(2026, 3, 9) }),
      session({ completedAt: at(2026, 3, 8) }),
    ];
    expect(streak(sessions, NOW)).toBe(3);
  });

  it("does not break the streak if today has no focus yet", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 9) }),
      session({ completedAt: at(2026, 3, 8) }),
    ];
    expect(streak(sessions, NOW)).toBe(2);
  });

  it("breaks on a missed day", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 10) }),
      session({ completedAt: at(2026, 3, 8) }),
    ];
    expect(streak(sessions, NOW)).toBe(1);
  });

  it("is zero with no focus sessions", () => {
    expect(streak([session({ mode: "shortBreak" })], NOW)).toBe(0);
    expect(streak([], NOW)).toBe(0);
  });

  it("ignores break sessions when computing streak", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 10) }),
      session({ mode: "shortBreak", completedAt: at(2026, 3, 9) }),
    ];
    expect(streak(sessions, NOW)).toBe(1);
  });
});

describe("lastNDays", () => {
  it("returns the requested number of buckets, oldest first, ending today", () => {
    const buckets = lastNDays([], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets[buckets.length - 1].date.getDate()).toBe(10);
    expect(buckets[0].date.getDate()).toBe(4);
  });

  it("aggregates focus minutes and counts into the right day", () => {
    const sessions = [
      session({ completedAt: at(2026, 3, 10), minutes: 25 }),
      session({ completedAt: at(2026, 3, 10, 16), minutes: 25 }),
      session({ completedAt: at(2026, 3, 8), minutes: 15 }),
      session({ mode: "shortBreak", completedAt: at(2026, 3, 10) }),
    ];
    const buckets = lastNDays(sessions, 7, NOW);
    const today = buckets[buckets.length - 1];
    const twoDaysAgo = buckets[buckets.length - 3];
    expect(today.focusCount).toBe(2);
    expect(today.focusMinutes).toBe(50);
    expect(twoDaysAgo.focusMinutes).toBe(15);
  });

  it("fills empty days with zeros", () => {
    const buckets = lastNDays([], 7, NOW);
    for (const b of buckets) {
      expect(b.focusCount).toBe(0);
      expect(b.focusMinutes).toBe(0);
    }
  });
});
