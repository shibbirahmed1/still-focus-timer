"use client";

import { useState } from "react";
import { BarChart3, History } from "lucide-react";
import { StatsPanel } from "./StatsPanel";
import { HistoryList } from "./HistoryList";

type Tab = "stats" | "history";

const TABS: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "history", label: "History", icon: History },
];

export function SidePanel() {
  const [tab, setTab] = useState<Tab>("stats");

  return (
    <aside className="card animate-fade-up flex flex-col p-5 sm:p-6" aria-label="Progress">
      <div className="mb-5 flex gap-1 rounded-full border border-border bg-surface-2/60 p-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className="focus-ring flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all"
              style={
                active
                  ? { backgroundColor: "var(--surface)", color: "var(--text)", boxShadow: "var(--shadow-card)" }
                  : { color: "var(--muted)" }
              }
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="min-h-[240px]">{tab === "stats" ? <StatsPanel /> : <HistoryList />}</div>
    </aside>
  );
}
