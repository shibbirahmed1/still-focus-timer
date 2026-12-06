"use client";

import { useEffect } from "react";
import { formatClock } from "@/lib/format";
import { APP_NAME } from "@/lib/constants";
import type { Status } from "@/types";

/**
 * Reflects the live countdown in the document title and flashes the title
 * when the timer is paused/attention-worthy.
 */
export function useDocumentTitle(remainingMs: number, status: Status, modeLabel: string): void {
  useEffect(() => {
    if (status === "running" || status === "paused") {
      const prefix = status === "paused" ? "Paused · " : "";
      document.title = `${prefix}${formatClock(remainingMs)} — ${modeLabel} · ${APP_NAME}`;
    } else {
      document.title = `${modeLabel} · ${APP_NAME}`;
    }
  }, [remainingMs, status, modeLabel]);
}
