"use client";

import { useTimerStore } from "@/store/useTimerStore";
import { MAX_DURATION, MIN_DURATION } from "@/lib/constants";
import {
  notificationsSupported,
  notificationPermission,
  requestNotificationPermission,
} from "@/lib/notify";
import { Sheet } from "./Sheet";
import { Stepper } from "./Stepper";
import { Toggle } from "./Toggle";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SettingsSheet({ open, onClose }: Props) {
  const settings = useTimerStore((s) => s.settings);
  const updateDurations = useTimerStore((s) => s.updateDurations);
  const updateSettings = useTimerStore((s) => s.updateSettings);
  const resetSettings = useTimerStore((s) => s.resetSettings);
  const clearSessions = useTimerStore((s) => s.clearSessions);

  const supported = notificationsSupported();
  const permission = notificationPermission();

  const handleNotifications = async (enabled: boolean) => {
    if (enabled && supported && permission !== "granted") {
      const result = await requestNotificationPermission();
      updateSettings({ notificationsEnabled: result === "granted" });
      return;
    }
    updateSettings({ notificationsEnabled: enabled });
  };

  return (
    <Sheet open={open} title="Settings" onClose={onClose}>
      <div className="space-y-6">
        <section>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Durations
          </h3>
          <div className="divide-y divide-border">
            <Stepper
              label="Focus"
              value={settings.durations.focus}
              min={MIN_DURATION}
              max={MAX_DURATION}
              suffix="min"
              onChange={(v) => updateDurations({ focus: v })}
            />
            <Stepper
              label="Short break"
              value={settings.durations.shortBreak}
              min={MIN_DURATION}
              max={MAX_DURATION}
              suffix="min"
              onChange={(v) => updateDurations({ shortBreak: v })}
            />
            <Stepper
              label="Long break"
              value={settings.durations.longBreak}
              min={MIN_DURATION}
              max={MAX_DURATION}
              suffix="min"
              onChange={(v) => updateDurations({ longBreak: v })}
            />
            <Stepper
              label="Long break after"
              hint="Focus blocks before a long break"
              value={settings.durations.longBreakInterval}
              min={1}
              max={12}
              suffix="blocks"
              onChange={(v) => updateDurations({ longBreakInterval: v })}
            />
          </div>
        </section>

        <section>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Flow
          </h3>
          <Toggle
            label="Auto-start next phase"
            hint="Begin the next timer automatically"
            checked={settings.autoStartNext}
            onChange={(v) => updateSettings({ autoStartNext: v })}
          />
        </section>

        <section>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Alerts
          </h3>
          <Toggle
            label="Sound"
            hint="Play a chime when a session ends"
            checked={settings.soundEnabled}
            onChange={(v) => updateSettings({ soundEnabled: v })}
          />
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm text-text">Volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              disabled={!settings.soundEnabled}
              onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
              className="focus-ring h-1.5 w-40 cursor-pointer appearance-none rounded-full bg-border accent-[var(--accent)] disabled:opacity-40"
              aria-label="Chime volume"
              style={{ accentColor: "var(--accent)" }}
            />
          </div>
          <Toggle
            label="Notifications"
            hint={
              !supported
                ? "Not supported in this browser"
                : permission === "denied"
                  ? "Blocked in browser settings"
                  : "Show a desktop notification"
            }
            checked={settings.notificationsEnabled}
            disabled={!supported || permission === "denied"}
            onChange={handleNotifications}
          />
          <Toggle
            label="Vibration"
            hint="Buzz on supported devices"
            checked={settings.vibrationEnabled}
            onChange={(v) => updateSettings({ vibrationEnabled: v })}
          />
        </section>

        <section className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={resetSettings}
            className="focus-ring flex-1 rounded-xl border border-border bg-surface-2/60 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2"
          >
            Reset settings
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Clear all session history? This cannot be undone.")) {
                clearSessions();
              }
            }}
            className="focus-ring flex-1 rounded-xl border border-border bg-surface-2/60 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
          >
            Clear history
          </button>
        </section>
      </div>
    </Sheet>
  );
}
