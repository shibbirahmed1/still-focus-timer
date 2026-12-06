import { describe, it, expect } from "vitest";
import {
  clamp,
  clampDuration,
  durationMs,
  nextPhase,
  progress,
  splitTime,
} from "@/lib/timer";

describe("clamp", () => {
  it("bounds a value within range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe("clampDuration", () => {
  it("rounds and clamps to 1..180", () => {
    expect(clampDuration(0)).toBe(1);
    expect(clampDuration(-5)).toBe(1);
    expect(clampDuration(200)).toBe(180);
    expect(clampDuration(24.6)).toBe(25);
  });
  it("falls back to 1 for non-finite values", () => {
    expect(clampDuration(Number.NaN)).toBe(1);
    expect(clampDuration(Infinity)).toBe(1);
  });
});

describe("durationMs", () => {
  it("converts minutes to milliseconds", () => {
    expect(durationMs(1)).toBe(60_000);
    expect(durationMs(25)).toBe(1_500_000);
  });
});

describe("nextPhase", () => {
  it("moves focus to short break and advances the cycle", () => {
    expect(nextPhase("focus", 0, 4)).toEqual({ mode: "shortBreak", focusCountInCycle: 1 });
    expect(nextPhase("focus", 2, 4)).toEqual({ mode: "shortBreak", focusCountInCycle: 3 });
  });

  it("moves to a long break on the interval boundary", () => {
    expect(nextPhase("focus", 3, 4)).toEqual({ mode: "longBreak", focusCountInCycle: 4 });
  });

  it("returns to focus after a long break and resets the cycle", () => {
    expect(nextPhase("longBreak", 4, 4)).toEqual({ mode: "focus", focusCountInCycle: 0 });
  });

  it("returns to focus after a short break keeping the cycle count", () => {
    expect(nextPhase("shortBreak", 2, 4)).toEqual({ mode: "focus", focusCountInCycle: 2 });
  });

  it("treats a zero/negative interval as 1", () => {
    expect(nextPhase("focus", 0, 0)).toEqual({ mode: "longBreak", focusCountInCycle: 1 });
  });
});

describe("progress", () => {
  it("is 1 when full and 0 when empty", () => {
    expect(progress(1000, 1000)).toBe(1);
    expect(progress(1000, 0)).toBe(0);
  });
  it("clamps remaining beyond bounds", () => {
    expect(progress(1000, 2000)).toBe(1);
    expect(progress(1000, -500)).toBe(0);
  });
  it("handles zero total safely", () => {
    expect(progress(0, 0)).toBe(0);
  });
});

describe("splitTime", () => {
  it("ceils so a fresh timer shows full time", () => {
    expect(splitTime(1_500_000)).toEqual({ minutes: 25, seconds: 0 });
    expect(splitTime(59_001)).toEqual({ minutes: 1, seconds: 0 });
    expect(splitTime(59_000)).toEqual({ minutes: 0, seconds: 59 });
  });
  it("never returns negative time", () => {
    expect(splitTime(-1000)).toEqual({ minutes: 0, seconds: 0 });
  });
});
