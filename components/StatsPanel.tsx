"use client";

import { Flame, Timer, Target } from "lucide-react";
import { useTimerStore } from "@/store/useTimerStore";
import { lastNDays, streak, todaySummary } from "@/lib/stats";
import { formatMinutes } from "@/lib/format";

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Flame;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface-2/40 p-3.5">
      <Icon size={15} className="text-muted" />
      <span className="tabular text-xl font-semibold leading-none">{value}</span>
      <span className="text-[11px] uppercase tracking-wider text-muted">{label}</span>
    </div>
  );
}

export function StatsPanel() {
  const sessions = useTimerStore((s) => s.sessions);
  const now = new Date();
  const today = todaySummary(sessions, now);
  const days = lastNDays(sessions, 7, now);
  const currentStreak = streak(sessions, now);

  const maxMinutes = Math.max(1, ...days.map((d) => d.focusMinutes));

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat icon={Target} value={String(today.focusCount)} label="Sessions" />
        <Stat icon={Timer} value={formatMinutes(today.focusMinutes)} label="Focused" />
        <Stat icon={Flame} value={`${currentStreak}d`} label="Streak" />
      </div>

      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="text-sm font-medium text-text">Last 7 days</h3>
          <span className="text-[11px] text-muted">minutes focused</span>
        </div>
        <div className="flex h-28 items-end justify-between gap-1.5">
          {days.map((d, i) => {
            const heightPct = d.focusMinutes === 0 ? 3 : Math.max(8, (d.focusMinutes / maxMinutes) * 100);
            const isToday = i === days.length - 1;
            return (
              <div key={i} className="group flex flex-1 flex-col items-center gap-1.5">
                <div className="relative flex h-24 w-full items-end justify-center">
                  <div
                    className="w-full max-w-[26px] rounded-md transition-all duration-500"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: isToday ? "var(--accent)" : "var(--border)",
                      opacity: d.focusMinutes === 0 ? 0.5 : 1,
                    }}
                    title={`${d.label}: ${d.focusMinutes} min`}
                  />
                </div>
                <span
                  className={`text-[10px] ${isToday ? "font-semibold text-text" : "text-muted"}`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
