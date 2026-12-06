"use client";

import { useEffect, useRef, useState } from "react";
import { useTimerStore } from "@/store/useTimerStore";
import { playChime } from "@/lib/chime";
import { showNotification, vibrate } from "@/lib/notify";

export interface EngineState {
  remainingMs: number;
  mounted: boolean;
}

/**
 * Drives the countdown. Uses a 250ms interval purely to refresh the display;
 * the actual remaining time is always derived from the persisted `endTime`,
 * so the timer stays accurate across tab throttling and reloads.
 */
export function useTimerEngine(): EngineState {
  const timer = useTimerStore((s) => s.timer);
  const settings = useTimerStore((s) => s.settings);
  const complete = useTimerStore((s) => s.complete);

  const [remainingMs, setRemainingMs] = useState(timer.remainingMs);
  const [mounted, setMounted] = useState(false);
  const completingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (timer.status !== "running" || timer.endTime === null) {
      setRemainingMs(timer.remainingMs);
      return;
    }

    const update = () => {
      const left = Math.max(0, timer.endTime! - Date.now());
      setRemainingMs(left);
      if (left <= 0 && !completingRef.current) {
        completingRef.current = true;
        const finishedMode = timer.mode;
        const session = complete();
        if (settings.soundEnabled) playChime(settings.volume);
        if (settings.notificationsEnabled && session) {
          showNotification(
            finishedMode === "focus" ? "Focus complete" : "Break complete",
            finishedMode === "focus"
              ? "Nice work. Time for a break."
              : "Break's over. Ready to focus?",
          );
        }
        if (settings.vibrationEnabled) vibrate(finishedMode === "focus" ? [200, 100, 200] : 120);
        setTimeout(() => {
          completingRef.current = false;
        }, 500);
      }
    };

    update();
    const interval = window.setInterval(update, 250);

    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timer.status, timer.endTime, timer.remainingMs, timer.mode, complete, settings]);

  return {
    remainingMs: timer.status === "running" ? remainingMs : timer.remainingMs,
    mounted,
  };
}
