export type Mode = "focus" | "shortBreak" | "longBreak";

export type Status = "idle" | "running" | "paused";

export interface Durations {
  focus: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
}

export interface Settings {
  durations: Durations;
  autoStartNext: boolean;
  soundEnabled: boolean;
  volume: number;
  notificationsEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface Session {
  id: string;
  mode: Mode;
  minutes: number;
  task?: string;
  completedAt: number;
}

export interface TimerState {
  mode: Mode;
  status: Status;
  remainingMs: number;
  endTime: number | null;
  focusCountInCycle: number;
  task: string;
}

export interface DayDatum {
  date: Date;
  label: string;
  focusCount: number;
  minutes: number;
}
