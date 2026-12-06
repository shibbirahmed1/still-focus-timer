"use client";

import type { Mode } from "@/types";
import { MODE_LABELS, MODE_ORDER } from "@/lib/constants";

interface Props {
  mode: Mode;
  disabled: boolean;
  onChange: (mode: Mode) => void;
}

export function ModeTabs({ mode, disabled, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Timer mode"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-2/60 p-1"
    >
      {MODE_ORDER.map((m) => {
        const active = m === mode;
        return (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(m)}
            className="focus-ring rounded-full px-4 py-1.5 text-[13px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
            style={
              active
                ? { backgroundColor: "var(--surface)", color: "var(--text)", boxShadow: "var(--shadow-card)" }
                : { color: "var(--muted)" }
            }
          >
            {MODE_LABELS[m]}
          </button>
        );
      })}
    </div>
  );
}
