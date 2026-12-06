"use client";

import { useEffect } from "react";
import { useTimerStore } from "@/store/useTimerStore";
import type { Mode } from "@/types";

interface Options {
  onOpenHelp: () => void;
  disabled?: boolean;
}

const MODE_KEYS: Record<string, Mode> = {
  "1": "focus",
  "2": "shortBreak",
  "3": "longBreak",
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts({ onOpenHelp, disabled }: Options): void {
  useEffect(() => {
    if (disabled) return;

    const handler = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const store = useTimerStore.getState();

      switch (event.key) {
        case " ":
          event.preventDefault();
          if (store.timer.status === "running") store.pause();
          else store.start();
          break;
        case "r":
        case "R":
          event.preventDefault();
          store.reset();
          break;
        case "s":
        case "S":
          event.preventDefault();
          store.skip();
          break;
        case "?":
          event.preventDefault();
          onOpenHelp();
          break;
        default: {
          const mode = MODE_KEYS[event.key];
          if (mode) {
            event.preventDefault();
            store.setMode(mode);
          }
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpenHelp, disabled]);
}
