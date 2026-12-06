"use client";

import { Sheet } from "./Sheet";

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Space"], label: "Start / Pause" },
  { keys: ["R"], label: "Reset current timer" },
  { keys: ["S"], label: "Skip to next phase" },
  { keys: ["1"], label: "Focus mode" },
  { keys: ["2"], label: "Short break" },
  { keys: ["3"], label: "Long break" },
  { keys: ["?"], label: "Show this help" },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsHelp({ open, onClose }: Props) {
  return (
    <Sheet open={open} title="Keyboard shortcuts" onClose={onClose}>
      <ul className="divide-y divide-border">
        {SHORTCUTS.map(({ keys, label }) => (
          <li key={label} className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm text-text">{label}</span>
            <span className="flex items-center gap-1">
              {keys.map((k) => (
                <kbd
                  key={k}
                  className="rounded-md border border-border bg-surface-2 px-2 py-0.5 font-sans text-xs font-medium text-muted"
                >
                  {k}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] text-muted">
        Shortcuts are ignored while typing in a field.
      </p>
    </Sheet>
  );
}
