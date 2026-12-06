import type { Durations, Mode } from "@/types";
import { MAX_DURATION, MIN_DURATION } from "@/lib/constants";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampDuration(minutes: number): number {
  if (!Number.isFinite(minutes)) return MIN_DURATION;
  return clamp(Math.round(minutes), MIN_DURATION, MAX_DURATION);
}

export function durationMs(minutes: number): number {
  return Math.round(minutes * 60_000);
}

export function modeDurationMs(mode: Mode, durations: Durations): number {
  return durationMs(durations[mode]);
}

export interface NextPhase {
  mode: Mode;
  focusCountInCycle: number;
}

/**
 * Decide the next phase after completing `current`.
 * - Completing a focus session advances the cycle; a long break follows
 *   every `longBreakInterval` focus sessions, otherwise a short break.
 * - Completing any break returns to focus and does not change the cycle count
 *   (a long break resets it back to 0).
 */
export function nextPhase(
  current: Mode,
  focusCountInCycle: number,
  longBreakInterval: number,
): NextPhase {
  const interval = Math.max(1, Math.round(longBreakInterval));

  if (current === "focus") {
    const completed = focusCountInCycle + 1;
    if (completed >= interval) {
      return { mode: "longBreak", focusCountInCycle: completed };
    }
    return { mode: "shortBreak", focusCountInCycle: completed };
  }

  if (current === "longBreak") {
    return { mode: "focus", focusCountInCycle: 0 };
  }

  return { mode: "focus", focusCountInCycle };
}

/** Fraction of the phase remaining, clamped to [0, 1]. */
export function progress(totalMs: number, remainingMs: number): number {
  if (totalMs <= 0) return 0;
  const remaining = clamp(remainingMs, 0, totalMs);
  return remaining / totalMs;
}

/** Split a millisecond duration into mm:ss (ceil so a fresh timer shows full time). */
export function splitTime(ms: number): { minutes: number; seconds: number } {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return { minutes: Math.floor(total / 60), seconds: total % 60 };
}
