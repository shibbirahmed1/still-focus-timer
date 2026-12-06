"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}

export function Stepper({ label, hint, value, min, max, step = 1, suffix, onChange }: Props) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm text-text">{label}</p>
        {hint && <p className="text-[11px] text-muted">{hint}</p>}
      </div>
      <div className="flex items-center gap-1 rounded-full border border-border bg-surface-2/60 p-0.5">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          className="focus-ring grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:text-text disabled:opacity-30"
          aria-label={`Decrease ${label}`}
        >
          <Minus size={14} />
        </button>
        <span className="tabular min-w-[46px] text-center text-sm font-medium">
          {value}
          {suffix && <span className="text-muted"> {suffix}</span>}
        </span>
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          className="focus-ring grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:text-text disabled:opacity-30"
          aria-label={`Increase ${label}`}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
