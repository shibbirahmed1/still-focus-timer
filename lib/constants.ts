import type { Mode, Settings } from "@/types";

export const APP_NAME = "Still";

export const STORAGE_KEYS = {
  settings: "still.settings",
  timer: "still.timer",
  sessions: "still.sessions",
  theme: "still-theme",
} as const;

export const MAX_SESSIONS = 200;

export const DEFAULT_SETTINGS: Settings = {
  durations: {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    longBreakInterval: 4,
  },
  autoStartNext: false,
  soundEnabled: true,
  volume: 0.6,
  notificationsEnabled: false,
  vibrationEnabled: true,
};

export const MIN_DURATION = 1;
export const MAX_DURATION = 180;

export const MODE_LABELS: Record<Mode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

export const MODE_ACCENTS: Record<Mode, string> = {
  focus: "#6366f1",
  shortBreak: "#10b981",
  longBreak: "#0ea5e9",
};

export const MODE_ORDER: Mode[] = ["focus", "shortBreak", "longBreak"];
