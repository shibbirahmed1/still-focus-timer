# Still — Feature Analysis

Still is a calm, beautiful focus reminder countdown (Pomodoro-style) that runs entirely in the browser and is published to GitHub Pages. This document lists what the app does and why.

## Core concept

A single hero timer that helps you start a focus block, take restorative breaks, and see your progress build up over days — without accounts, backend, or clutter.

## Must-have features (v1)

| # | Feature | Detail |
|---|---------|--------|
| 1 | Timer modes | Focus, Short Break, Long Break, each with its own accent color |
| 2 | Accurate countdown | Timestamp-based (`endTime - Date.now()`) so drift never accumulates; resyncs on tab focus and reload |
| 3 | Controls | Start / Pause, Reset, Skip, and ±1 min adjust (adjust only while idle or paused) |
| 4 | Configurable durations | Focus / short / long durations and long-break interval (defaults 25 / 5 / 15 minutes, long break every 4 focus blocks), persisted |
| 5 | Auto-cycle | Focus → break → focus; a long break after N focus blocks; optional auto-start of the next phase |
| 6 | Circular progress ring | SVG ring showing remaining progress, gradient stroke, mode-tinted glow, large tabular numerals |
| 7 | Completion alerts | Generated Web Audio chime (no audio files), browser Notification (permission-gated), title flash, optional vibration |
| 8 | Session log | History of completed sessions (mode, minutes, task, time), newest first, capped at 200 entries |
| 9 | Stats | Today's focus count, today's focused minutes, current day streak, and a last-7-days bar chart |
| 10 | Task label | Optional free-text task bound to the current focus block and saved with the session |
| 11 | Themes | Light / Dark / System, persisted, no flash of wrong theme on load |
| 12 | Keyboard shortcuts | `Space` start/pause, `R` reset, `S` skip, `1/2/3` switch mode, `?` help — ignored while typing |
| 13 | Accessibility | Throttled `aria-live` timer updates, visible focus rings, `prefers-reduced-motion` support, AA contrast |
| 14 | Responsive | Two-column desktop (timer + side panel), stacked mobile; usable from 320px up |
| 15 | Persistence | Settings, theme, sessions, streak, and an in-flight running timer survive reload via `localStorage` |
| 16 | Static-hosting safe | Fully client-rendered static export; works under a GitHub Pages sub-path (`/repo/`) |

## Nice-to-have (post-v1, not blocking)

- Installable PWA (manifest + icons + offline cache) that respects the Pages `basePath`.
- Alternate chime voices (soft bell, marimba, off).
- Export the session log as JSON or CSV.

## Out of scope

- Accounts, cloud sync, or cross-device data.
- Notifications while the app is fully closed (requires a push server; client-only alerts fire while a tab is open).
- A separate task/kanban manager.

## Design principles

- **Calm over clever.** Soft gradients, generous space, one clear primary action.
- **Fast to read.** Giant monospaced numerals; everything else recedes.
- **Zero friction.** Opens instantly, remembers everything, no sign-in.
- **Respectful alerts.** Sound and notifications are opt-in and independently controllable.
