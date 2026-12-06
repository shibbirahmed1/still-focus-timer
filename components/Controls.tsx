"use client";

import { Play, Pause, RotateCcw, SkipForward, Minus, Plus } from "lucide-react";
import type { Status } from "@/types";

interface Props {
  status: Status;
  accent: string;
  onStartPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onAdjust: (delta: number) => void;
}

const iconButton =
  "focus-ring grid h-12 w-12 place-items-center rounded-full border border-border bg-surface text-muted transition-all hover:-translate-y-0.5 hover:text-text hover:shadow-sm active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none";

export function Controls({ status, accent, onStartPause, onReset, onSkip, onAdjust }: Props) {
  const running = status === "running";
  const adjustDisabled = running;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onAdjust(-1)}
          disabled={adjustDisabled}
          className={iconButton}
          aria-label="Subtract one minute"
          title="−1 min"
        >
          <Minus size={18} />
        </button>

        <button
          type="button"
          onClick={onStartPause}
          className="focus-ring group relative flex h-16 min-w-[152px] items-center justify-center gap-2.5 rounded-full px-8 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
          style={{ backgroundColor: accent }}
          aria-label={running ? "Pause timer" : "Start timer"}
        >
          {running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          <span>{running ? "Pause" : "Start"}</span>
        </button>

        <button
          type="button"
          onClick={() => onAdjust(1)}
          disabled={adjustDisabled}
          className={iconButton}
          aria-label="Add one minute"
          title="+1 min"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="focus-ring flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          <RotateCcw size={14} />
          Reset
        </button>
        <span className="h-4 w-px bg-border" aria-hidden />
        <button
          type="button"
          onClick={onSkip}
          className="focus-ring flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          <SkipForward size={14} />
          Skip
        </button>
      </div>
    </div>
  );
}
