import type { Session } from "@/types";

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function dayKey(date: Date): string {
  const d = startOfDay(date);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export interface TodaySummary {
  focusCount: number;
  focusMinutes: number;
  breakMinutes: number;
}

export function todaySummary(sessions: Session[], now: Date = new Date()): TodaySummary {
  const summary: TodaySummary = { focusCount: 0, focusMinutes: 0, breakMinutes: 0 };
  for (const s of sessions) {
    if (!sameDay(new Date(s.completedAt), now)) continue;
    if (s.mode === "focus") {
      summary.focusCount += 1;
      summary.focusMinutes += s.minutes;
    } else {
      summary.breakMinutes += s.minutes;
    }
  }
  return summary;
}

/**
 * Consecutive-day streak ending today (or yesterday, if today has no focus yet,
 * so a streak isn't shown as broken before you've started today's session).
 */
export function streak(sessions: Session[], now: Date = new Date()): number {
  const focusDays = new Set(
    sessions.filter((s) => s.mode === "focus").map((s) => dayKey(new Date(s.completedAt))),
  );
  if (focusDays.size === 0) return 0;

  let cursor = startOfDay(now);
  if (!focusDays.has(dayKey(cursor))) {
    cursor = addDays(cursor, -1);
    if (!focusDays.has(dayKey(cursor))) return 0;
  }

  let count = 0;
  while (focusDays.has(dayKey(cursor))) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export interface DayBucket {
  date: Date;
  label: string;
  focusCount: number;
  focusMinutes: number;
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Focus stats for each of the last `days` calendar days, oldest first. */
export function lastNDays(
  sessions: Session[],
  days = 7,
  now: Date = new Date(),
): DayBucket[] {
  const buckets: DayBucket[] = [];
  const byKey = new Map<string, { count: number; minutes: number }>();

  for (const s of sessions) {
    if (s.mode !== "focus") continue;
    const key = dayKey(new Date(s.completedAt));
    const entry = byKey.get(key) ?? { count: 0, minutes: 0 };
    entry.count += 1;
    entry.minutes += s.minutes;
    byKey.set(key, entry);
  }

  const today = startOfDay(now);
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    const entry = byKey.get(dayKey(date));
    buckets.push({
      date,
      label: WEEKDAY[date.getDay()],
      focusCount: entry?.count ?? 0,
      focusMinutes: entry?.minutes ?? 0,
    });
  }
  return buckets;
}
