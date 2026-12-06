"use client";

import { useTimerStore } from "@/store/useTimerStore";
import { MODE_ACCENTS, MODE_LABELS } from "@/lib/constants";
import { modeDurationMs, progress } from "@/lib/timer";
import { formatClock } from "@/lib/format";
import { TimerRing } from "./TimerRing";
import { ModeTabs } from "./ModeTabs";
import { Controls } from "./Controls";
import { TaskInput } from "./TaskInput";

interface Props {
  remainingMs: number;
  mounted: boolean;
}

export function TimerPanel({ remainingMs, mounted }: Props) {
  const timer = useTimerStore((s) => s.timer);
  const settings = useTimerStore((s) => s.settings);
  const start = useTimerStore((s) => s.start);
  const pause = useTimerStore((s) => s.pause);
  const reset = useTimerStore((s) => s.reset);
  const skip = useTimerStore((s) => s.skip);
  const setMode = useTimerStore((s) => s.setMode);
  const adjust = useTimerStore((s) => s.adjust);
  const setTask = useTimerStore((s) => s.setTask);

  const accent = MODE_ACCENTS[timer.mode];
  const total = modeDurationMs(timer.mode, settings.durations);
  const fraction = progress(total, remainingMs);
  const running = timer.status === "running";
  const label = MODE_LABELS[timer.mode];

  const cycleDots = Math.max(1, settings.durations.longBreakInterval);
  const completedInCycle = timer.focusCountInCycle % cycleDots;

  return (
    <section
      className="card animate-fade-up flex flex-col items-center gap-7 px-5 py-9 sm:px-8 sm:py-11"
      aria-label="Focus timer"
    >
      <ModeTabs mode={timer.mode} disabled={running} onChange={setMode} />

      <TimerRing remainingFraction={fraction} accent={accent} mode={timer.mode}>
        <span className="mb-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-muted">
          {label}
        </span>
        <span
          className="tabular font-light leading-none tracking-tight"
          style={{ fontSize: "clamp(56px, 16vw, 104px)", fontVariantNumeric: "tabular-nums" }}
          aria-live="off"
        >
          {mounted ? formatClock(remainingMs) : "--:--"}
        </span>
        <span className="mt-3 flex items-center gap-1.5" aria-hidden>
          {Array.from({ length: cycleDots }).map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full transition-colors"
              style={{
                backgroundColor: i < completedInCycle ? accent : "var(--border)",
              }}
            />
          ))}
        </span>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {mounted && timer.status === "running"
            ? `${Math.ceil(remainingMs / 60000)} minutes remaining`
            : ""}
        </span>
      </TimerRing>

      <Controls
        status={timer.status}
        accent={accent}
        onStartPause={running ? pause : start}
        onReset={reset}
        onSkip={skip}
        onAdjust={adjust}
      />

      <TaskInput
        task={timer.task}
        disabled={timer.mode !== "focus"}
        onCommit={setTask}
      />
    </section>
  );
}
