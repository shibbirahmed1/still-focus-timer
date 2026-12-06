import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Mode, Session, Settings, TimerState } from "@/types";
import {
  DEFAULT_SETTINGS,
  MAX_SESSIONS,
  STORAGE_KEYS,
} from "@/lib/constants";
import { clampDuration, modeDurationMs, nextPhase } from "@/lib/timer";

interface TimerStore {
  settings: Settings;
  timer: TimerState;
  sessions: Session[];

  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  setMode: (mode: Mode) => void;
  adjust: (deltaMinutes: number) => void;
  complete: (completedAt?: number) => Session | null;
  setTask: (task: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateDurations: (patch: Partial<Settings["durations"]>) => void;
  resetSettings: () => void;
  clearSessions: () => void;
}

function freshTimer(mode: Mode, durations: Settings["durations"], focusCount = 0): TimerState {
  return {
    mode,
    status: "idle",
    remainingMs: modeDurationMs(mode, durations),
    endTime: null,
    focusCountInCycle: focusCount,
    task: "",
  };
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      timer: freshTimer("focus", DEFAULT_SETTINGS.durations),
      sessions: [],

      start: () => {
        const { timer } = get();
        if (timer.status === "running") return;
        const remaining = timer.remainingMs > 0
          ? timer.remainingMs
          : modeDurationMs(timer.mode, get().settings.durations);
        set({
          timer: {
            ...timer,
            status: "running",
            remainingMs: remaining,
            endTime: Date.now() + remaining,
          },
        });
      },

      pause: () => {
        const { timer } = get();
        if (timer.status !== "running" || timer.endTime === null) return;
        const remainingMs = Math.max(0, timer.endTime - Date.now());
        set({ timer: { ...timer, status: "paused", remainingMs, endTime: null } });
      },

      reset: () => {
        const { timer, settings } = get();
        set({
          timer: {
            ...timer,
            status: "idle",
            remainingMs: modeDurationMs(timer.mode, settings.durations),
            endTime: null,
          },
        });
      },

      skip: () => {
        const { timer, settings } = get();
        const { mode, focusCountInCycle } = nextPhase(
          timer.mode,
          timer.focusCountInCycle,
          settings.durations.longBreakInterval,
        );
        const resetCount = timer.mode === "longBreak" ? 0 : focusCountInCycle;
        set({
          timer: {
            ...timer,
            mode,
            status: "idle",
            remainingMs: modeDurationMs(mode, settings.durations),
            endTime: null,
            focusCountInCycle: resetCount,
          },
        });
      },

      setMode: (mode) => {
        const { timer, settings } = get();
        if (timer.status === "running") return;
        set({
          timer: {
            ...timer,
            mode,
            status: "idle",
            remainingMs: modeDurationMs(mode, settings.durations),
            endTime: null,
          },
        });
      },

      adjust: (deltaMinutes) => {
        const { timer, settings } = get();
        if (timer.status === "running") return;
        const total = modeDurationMs(timer.mode, settings.durations);
        const base =
          timer.status === "paused" && timer.remainingMs < total
            ? timer.remainingMs
            : total;
        const next = Math.min(total, Math.max(60_000, base + deltaMinutes * 60_000));
        set({ timer: { ...timer, remainingMs: next } });
      },

      complete: (completedAt = Date.now()) => {
        const { timer, settings, sessions } = get();
        const total = modeDurationMs(timer.mode, settings.durations);
        const elapsedMs = timer.status === "running" && timer.endTime !== null
          ? total
          : Math.max(0, total - timer.remainingMs);
        const minutes = Math.max(1, Math.round(elapsedMs / 60_000));

        const session: Session = {
          id:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `${completedAt}-${Math.random().toString(36).slice(2)}`,
          mode: timer.mode,
          minutes,
          task: timer.mode === "focus" && timer.task.trim() ? timer.task.trim() : undefined,
          completedAt,
        };

        const wasFocus = timer.mode === "focus";
        const { mode, focusCountInCycle } = nextPhase(
          timer.mode,
          timer.focusCountInCycle,
          settings.durations.longBreakInterval,
        );
        const nextCount = timer.mode === "longBreak" ? 0 : focusCountInCycle;
        const nextRemaining = modeDurationMs(mode, settings.durations);
        const autoStart = settings.autoStartNext;

        set({
          sessions: [session, ...sessions].slice(0, MAX_SESSIONS),
          timer: {
            ...timer,
            mode,
            status: autoStart ? "running" : "idle",
            remainingMs: nextRemaining,
            endTime: autoStart ? Date.now() + nextRemaining : null,
            focusCountInCycle: nextCount,
            task: wasFocus ? "" : timer.task,
          },
        });

        return session;
      },

      setTask: (task) => set({ timer: { ...get().timer, task } }),

      updateSettings: (patch) => {
        const settings = { ...get().settings, ...patch };
        const timer = get().timer;
        // Re-sync the idle timer length if durations changed while idle.
        const durationsChanged = patch.durations !== undefined;
        const nextTimer =
          durationsChanged && timer.status === "idle"
            ? { ...timer, remainingMs: modeDurationMs(timer.mode, settings.durations) }
            : timer;
        set({ settings, timer: nextTimer });
      },

      updateDurations: (patch) => {
        const current = get().settings.durations;
        const next = { ...current };
        for (const key of Object.keys(patch) as (keyof typeof current)[]) {
          const value = patch[key];
          if (value === undefined) continue;
          next[key] = key === "longBreakInterval"
            ? Math.min(12, Math.max(1, Math.round(value)))
            : clampDuration(value);
        }
        get().updateSettings({ durations: next });
      },

      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),

      clearSessions: () => set({ sessions: [] }),
    }),
    {
      name: "still-store",
      version: 1,
      partialize: (state) => ({
        settings: state.settings,
        timer: state.timer,
        sessions: state.sessions,
      }),
    },
  ),
);

export { STORAGE_KEYS };
