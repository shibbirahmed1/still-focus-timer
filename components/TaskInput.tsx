"use client";

import { useState } from "react";
import { CircleDot } from "lucide-react";

interface Props {
  task: string;
  disabled?: boolean;
  onCommit: (task: string) => void;
}

export function TaskInput({ task, disabled, onCommit }: Props) {
  const [value, setValue] = useState(task);
  const [focused, setFocused] = useState(false);

  // Keep the field in sync when the store clears it after a session completes.
  const shown = focused ? value : task;

  return (
    <div className="flex w-full max-w-sm items-center gap-2 rounded-2xl border border-border bg-surface-2/50 px-3.5 py-2.5 transition-colors focus-within:border-accent/50">
      <CircleDot size={15} className="shrink-0 text-muted" />
      <input
        type="text"
        value={shown}
        disabled={disabled}
        maxLength={80}
        placeholder="What are you focusing on?"
        aria-label="Current task"
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => {
          setValue(task);
          setFocused(true);
        }}
        onBlur={() => {
          setFocused(false);
          onCommit(value.trim());
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted/70 disabled:cursor-not-allowed"
      />
      {shown.length > 0 && (
        <span className="shrink-0 text-[11px] text-muted tabular">{shown.length}/80</span>
      )}
    </div>
  );
}
