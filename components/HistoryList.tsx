"use client";

import { useMemo } from "react";
import { Coffee, Sparkles } from "lucide-react";
import { useTimerStore } from "@/store/useTimerStore";
import { MODE_LABELS } from "@/lib/constants";
import { formatDayHeading, formatMinutes, formatTimeOfDay } from "@/lib/format";
import type { Session } from "@/types";

function groupByDay(sessions: Session[]): { heading: string; items: Session[] }[] {
  const groups: { heading: string; items: Session[] }[] = [];
  for (const s of sessions) {
    const heading = formatDayHeading(s.completedAt);
    const last = groups[groups.length - 1];
    if (last && last.heading === heading) last.items.push(s);
    else groups.push({ heading, items: [s] });
  }
  return groups;
}

export function HistoryList() {
  const sessions = useTimerStore((s) => s.sessions);
  const groups = useMemo(() => groupByDay(sessions), [sessions]);

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-surface-2">
          <Sparkles size={20} className="text-muted" />
        </div>
        <div>
          <p className="text-sm font-medium text-text">No sessions yet</p>
          <p className="mt-1 text-xs text-muted">Complete a focus block to start your log.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.heading}>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {group.heading}
          </h3>
          <ul className="flex flex-col">
            {group.items.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0"
              >
                <div
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                  style={{
                    backgroundColor:
                      s.mode === "focus" ? "var(--accent-soft)" : "var(--surface-2)",
                  }}
                >
                  {s.mode === "focus" ? (
                    <Sparkles size={13} style={{ color: "var(--accent)" }} />
                  ) : (
                    <Coffee size={13} className="text-muted" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-text">
                    {s.task || MODE_LABELS[s.mode]}
                  </p>
                  <p className="text-[11px] text-muted">
                    {MODE_LABELS[s.mode]} · {formatTimeOfDay(s.completedAt)}
                  </p>
                </div>
                <span className="tabular shrink-0 text-sm text-muted">
                  {formatMinutes(s.minutes)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
