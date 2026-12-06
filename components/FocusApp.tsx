"use client";

import { useCallback, useState } from "react";
import { Settings, Keyboard } from "lucide-react";
import { useTimerStore } from "@/store/useTimerStore";
import { useTimerEngine } from "@/hooks/useTimerEngine";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { unlockAudio } from "@/lib/chime";
import { MODE_ACCENTS, MODE_LABELS, APP_NAME } from "@/lib/constants";
import { TimerPanel } from "./TimerPanel";
import { SidePanel } from "./SidePanel";
import { ThemeToggle } from "./ThemeToggle";
import { SettingsSheet } from "./SettingsSheet";
import { ShortcutsHelp } from "./ShortcutsHelp";

export function FocusApp() {
  const { remainingMs, mounted } = useTimerEngine();
  const timer = useTimerStore((s) => s.timer);
  const accent = MODE_ACCENTS[timer.mode];

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useDocumentTitle(remainingMs, timer.status, MODE_LABELS[timer.mode]);
  useKeyboardShortcuts({
    onOpenHelp: () => setHelpOpen(true),
    disabled: settingsOpen || helpOpen,
  });

  const handlePrimaryGesture = useCallback(() => {
    unlockAudio();
  }, []);

  return (
    <div
      className="relative min-h-dvh"
      style={{ ["--accent" as string]: accent, ["--accent-soft" as string]: `${accent}1a` }}
      onPointerDown={handlePrimaryGesture}
    >
      <div className="ambient-glow" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-5xl flex-col px-4 py-5 sm:px-6 sm:py-8">
        <header className="mb-6 flex items-center justify-between sm:mb-10">
          <div className="flex items-center gap-2.5">
            <div
              className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: accent }}
              aria-hidden
            >
              <span className="text-lg font-semibold leading-none">S</span>
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold">{APP_NAME}</p>
              <p className="text-[11px] text-muted">Focus timer</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="focus-ring hidden h-9 w-9 place-items-center rounded-full border border-border bg-surface/70 text-muted backdrop-blur transition-colors hover:text-text sm:grid"
              aria-label="Keyboard shortcuts"
              title="Shortcuts (?)"
            >
              <Keyboard size={16} />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-border bg-surface/70 text-muted backdrop-blur transition-colors hover:text-text"
              aria-label="Settings"
              title="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </header>

        <main className="grid flex-1 gap-4 sm:gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <TimerPanel remainingMs={remainingMs} mounted={mounted} />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <SidePanel />
          </div>
        </main>

        <footer className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted sm:mt-8">
          <span>Press</span>
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">?</kbd>
          <span>for shortcuts</span>
        </footer>
      </div>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
