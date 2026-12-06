# Focus Reminder Countdown App — Implementation Plan

## Goal

Build a beautiful, calm-minimal focus timer (Pomodoro-style) as a **Next.js + TypeScript** app at the workspace root (`/config/workspace`), fully client-side, with a full focus suite: cycles, alerts, session history, stats/streaks, themes, keyboard shortcuts, and persistence — **deployed to GitHub Pages via GitHub Actions CI/CD**.

**Assumptions** (not asked, low-risk):
- App lives at workspace root (empty workspace).
- App name: **Still** (display name only, easily changed). Route: `/`.
- No backend/auth/DB. All state local (`localStorage`). No accounts, no sync.
- GitHub Pages **project site** (`https://<owner>.github.io/<repo>/`), built and deployed by Actions. If it's a user/org site (`<owner>.github.io`), basePath auto-resolves to empty (handled below).

---

## 1. Feature Analysis

### Must-have (v1)

| # | Feature | Detail |
|---|---------|--------|
| 1 | Timer modes | Focus, Short Break, Long Break with distinct accent colors |
| 2 | Accurate countdown | Timestamp-based (`endTime - Date.now()`), not tick-decrement; resyncs on tab focus/reload |
| 3 | Controls | Start/Pause, Reset, Skip, ±1 min adjust (only when idle/paused) |
| 4 | Configurable durations | Focus / short / long / long-break interval (defaults 25/5/15/4 min), persisted |
| 5 | Auto-cycle | Focus → break → focus; long break after N focus sessions; optional auto-start-next |
| 6 | Circular progress ring | SVG `stroke-dashoffset` ring, gradient stroke, mode-tinted ambient glow, large tabular numerals |
| 7 | Completion alerts | Web Audio chime (no audio files), browser Notification (permission-gated), title flash, optional vibration |
| 8 | Session log | History of completed sessions (mode, minutes, task, timestamp), capped at 200 |
| 9 | Stats | Today's focus count + focused minutes, current day streak, last-7-days bar chart |
| 10 | Task label | Optional text bound to the current focus session and stored in the log |
| 11 | Themes | Light / Dark / System, persisted, **no flash on load** |
| 12 | Keyboard shortcuts | `Space` start/pause, `R` reset, `S` skip, `1/2/3` modes, `?` help; ignored while typing |
| 13 | Accessibility | `aria-live` timer announcements (throttled), focus rings, `prefers-reduced-motion`, contrast ≥ 4.5:1 |
| 14 | Responsive | Two-column desktop (timer + side panel), stacked mobile; works 320px → wide |
| 15 | Persistence | Durations, settings, theme, sessions, streak, and an in-flight running timer survive reload |
| 16 | Static hosting-safe | Fully client-rendered; no server features; works under a sub-path basePath |

### Nice-to-have (only if time permits, not blocking v1)
- Installable PWA (manifest + icons + basic offline cache) — must respect `basePath` for asset URLs.
- Chime variants (soft bell / marimba / none).
- Export session log as JSON/CSV.

### Explicitly out of scope
- Accounts, cloud sync, or notifications while the app is **fully closed** (needs a push server; client-only chime/notify only fires while a tab is open).
- Task/kanban management — not included in this build.

---

## 2. Tech Decisions (opinionated)

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router)** + TypeScript strict, `output: 'export'` | Requested; single client route; static export required by GitHub Pages |
| Styling | **Tailwind CSS v4** + CSS variables for theme tokens | Fast, consistent tokens; no-flash theming via variables |
| State | **Zustand + `persist`** | Tiny, no provider boilerplate, narrow subscriptions |
| Theme | **next-themes** (class strategy) | Correct no-flash + system mode |
| Icons | **lucide-react** | Consistent minimal icon set |
| Motion | CSS transitions/animations only | ~0 KB, fits calm aesthetic; skip framer-motion |
| Sound | **Web Audio API** oscillator envelope (generated chime) | Zero asset weight; unlock on first gesture |
| Tests | **Vitest** for pure logic (`lib/timer.ts`, `lib/stats.ts`) | Timer math + streak logic are bug-prone |
| Dates | Tiny local helpers (no date-fns) | Avoid a dependency for a few formatters |
| Deploy | **GitHub Actions → GitHub Pages** (`actions/upload-pages-artifact` + `deploy-pages`) | Requested; deploy on push to `main` |

**No** backend, database, auth, analytics, or external services.

---

## 3. Deployment: GitHub Pages (static export)

### Next.js config (`next.config.ts`)

```ts
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const isUserSite = repo.endsWith('.github.io');
const basePath =
  process.env.GITHUB_ACTIONS && repo && !isUserSite ? `/${repo}` : '';

const nextConfig = {
  output: 'export',            // static HTML/CSS/JS in ./out
  trailingSlash: true,         // directory-style routes on Pages
  images: { unoptimized: true }, // no Next image server on Pages
  basePath,
  assetPrefix: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
export default nextConfig;
```

- Local dev (`npm run dev`) → `basePath` empty, normal `localhost:3000`.
- CI build → `GITHUB_REPOSITORY` auto-injected, so the site resolves under `/repo/`.
- Any runtime asset URL (PWA manifest/icon, if added) must read `process.env.NEXT_PUBLIC_BASE_PATH`.

### Workflow (`.github/workflows/deploy.yml`)

```yaml
name: Deploy to GitHub Pages
on:
  push: { branches: [main] }
  workflow_dispatch:
permissions: { contents: read, pages: write, id-token: write }
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --run
      - uses: actions/configure-pages@v5
      - run: npm run build
      - run: touch out/.nojekyll        # stop Jekyll eating /_next
      - uses: actions/upload-pages-artifact@v3
        with: { path: out }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- One-time repo setup: **Settings → Pages → Source: GitHub Actions** (documented in `docs/DEPLOY.md`).
- `.nojekyll` is mandatory — otherwise the `_next/` asset folder is stripped.
- CI runs lint + tests, so a failing build never publishes.

### Local deploy verification

- `npm run build` → inspect `out/` contains `index.html` + `_next/`.
- Simulate sub-path: `npm run build` with `GITHUB_ACTIONS=true GITHUB_REPOSITORY=owner/repo`, then serve `out/` behind `/repo/` (e.g. `npx serve` from a parent folder) and confirm assets/CSS load.
- Optional preview workflow (`deploy` on PRs to a preview channel) — deferred; not needed for v1.

---

## 4. Visual Design Spec (calm minimal)

Tokens in `app/globals.css` under `:root` and `.dark`:

```
Light: bg #F7F7F5 · surface #FFFFFF · text #14161A · muted #6B7280 · border rgba(0,0,0,.08)
Dark:  bg #0B0D12 · surface #12151C · text #EDEFF3 · muted #9AA3B2 · border rgba(255,255,255,.08)
Mode accents: focus #6366F1 · short break #10B981 · long break #0EA5E9
```

- **Layout**: centered `max-w-5xl` grid. Desktop: timer card (7 cols) + side panel with `Stats | History` tabs (5 cols). Mobile: stacked.
- **Ring**: 280–340px SVG, track at 10% accent opacity, progress stroke 8–10px rounded, accent gradient, soft glow.
- **Numerals**: `clamp(56px, 14vw, 128px)`, weight 200, `tabular-nums`, tight tracking. Mode label small uppercase letterspaced.
- **Ambient background**: subtle mode-tinted radial gradient, low opacity, fades on mode change.
- **Controls**: accent pill for Start/Pause; muted icon buttons for reset/skip.
- **Side panel**: surface card, 16px radius, 1px border, restrained shadow; minimal 7-day bars; thin-divider history rows.
- **Motion**: 200–300ms ease-out; disabled under `prefers-reduced-motion`.
- **Settings**: right slide-over (bottom sheet on mobile) with grouped rows + steppers/toggles.

---

## 5. Data Model (`types/index.ts`)

```ts
type Mode = 'focus' | 'shortBreak' | 'longBreak';
type Status = 'idle' | 'running' | 'paused';

interface Durations { focus: number; shortBreak: number; longBreak: number; longBreakInterval: number } // minutes

interface Settings {
  durations: Durations;
  autoStartNext: boolean;
  soundEnabled: boolean;
  volume: number;              // 0..1
  notificationsEnabled: boolean;
  vibrationEnabled: boolean;
}

interface Session {
  id: string;
  mode: Mode;
  minutes: number;             // actual completed minutes
  task?: string;
  completedAt: number;         // epoch ms
}

interface TimerState {
  mode: Mode;
  status: Status;
  remainingMs: number;         // truth when idle/paused
  endTime: number | null;      // truth when running
  focusCountInCycle: number;   // completed focus toward long break
  task: string;
}
```

Persisted keys: `still.settings`, `still.timer`, `still.sessions`. Theme via next-themes (`still-theme`).

---

## 6. Architecture / File Tree

```
/config/workspace
├─ .github/workflows/deploy.yml   # lint+test+build → Pages
├─ docs/
│  ├─ FEATURES.md                 # feature analysis (§1)
│  ├─ PLAN.md                     # project-local copy of this plan
│  └─ DEPLOY.md                   # Pages setup + CI/CD notes
├─ app/
│  ├─ layout.tsx                  # fonts, ThemeProvider, metadata
│  ├─ page.tsx                    # server shell → <FocusApp />
│  └─ globals.css                 # Tailwind + tokens + ambient styles
├─ components/
│  ├─ FocusApp.tsx                # client root: engine + layout + shortcuts
│  ├─ TimerPanel.tsx  TimerRing.tsx  ModeTabs.tsx  Controls.tsx  TaskInput.tsx
│  ├─ SidePanel.tsx  StatsPanel.tsx  HistoryList.tsx
│  ├─ SettingsSheet.tsx  ThemeToggle.tsx  ShortcutsHelp.tsx
├─ hooks/
│  ├─ useTimerEngine.ts   useKeyboardShortcuts.ts   useDocumentTitle.ts
├─ lib/
│  ├─ timer.ts  stats.ts  format.ts  chime.ts  notify.ts  constants.ts
├─ store/useTimerStore.ts
├─ types/index.ts
├─ tests/timer.test.ts  stats.test.ts
└─ package.json · tsconfig.json · next.config.ts · postcss.config.mjs · eslint config
```

**Key logic contracts**
- `start()`: if idle, `endTime = Date.now() + remainingMs`; status running.
- `pause()`: `remainingMs = endTime - Date.now()`; `endTime = null`.
- `useTimerEngine`: 250ms interval recomputes remaining **for display only**; at ≤0 calls `complete()` once (status-guarded).
- `complete()`: log session (focus advances cycle; task cleared after break), chime + notify, `nextMode(current, focusCount, interval)`, status = `autoStartNext ? running : idle`.
- `skip()`: advance mode without logging a completed focus.
- Hydration: mounted-gated skeleton for the timer to avoid SSR mismatch (static export prerenders); theme uses next-themes suppression.
- **Static-export safety**: no server actions, route handlers, middleware, or dynamic SSR — everything under `'use client'` that needs browser APIs.

---

## 7. Implementation Steps (execute in order, each verifiable)

**Step 1 — Docs + scaffold**
1. Create `docs/FEATURES.md`, `docs/PLAN.md`, `docs/DEPLOY.md`.
2. Init Next.js 15 + TS + Tailwind v4 at root; add `zustand`, `next-themes`, `lucide-react`, `vitest`.
3. `next.config.ts` with static export + basePath logic (§3); strict TS, `@/*` alias, ESLint, `.gitignore`.
- *Verify:* `npm run dev` placeholder renders; `npm run build` emits `out/`.

**Step 2 — Design system + shell**
1. Tokens in `globals.css` (light/dark, accents, radius, shadow, ambient).
2. `layout.tsx` with `next/font` + `ThemeProvider` (`attribute="class"`, `suppressHydrationWarning`) + metadata.
3. `FocusApp` + `ThemeToggle` responsive shell with placeholders.
- *Verify:* theme toggle (light/dark/system) with no flash on reload; correct at 320px and desktop.

**Step 3 — Types, constants, pure logic + tests**
1. `types/index.ts`, `lib/constants.ts` (defaults 25/5/15/4, 200-cap).
2. `lib/timer.ts` (`durationMs`, `nextMode`, `progress`, `clampAdjust`), `lib/stats.ts` (`todaySummary`, `streak`, `last7Days`).
3. `tests/timer.test.ts`, `tests/stats.test.ts`.
- *Verify:* `npm test -- --run` green; long-break rollover + midnight/streak boundaries covered.

**Step 4 — Store**
1. `useTimerStore` with `persist`; actions `start/pause/reset/skip/setMode/adjust/tick/complete/setTask/updateSettings`.
2. Narrow selector helpers.
- *Verify:* start → reload → resumes correctly; settings/sessions persist.

**Step 5 — Timer UI**
1. `useTimerEngine`, `useDocumentTitle` (live `mm:ss`, flash on complete).
2. `TimerRing` (SVG ring, mode glow, throttled `aria-live`), `ModeTabs`, `Controls`, `TaskInput`.
- *Verify:* accurate vs clock; pause/reset/skip/±1min; ring tracks progress + color.

**Step 6 — Alerts + settings**
1. `lib/chime.ts` (oscillator envelope, unlock on gesture), `lib/notify.ts` (permission on enable, denial-safe).
2. `SettingsSheet`: durations, long-break interval, auto-start, sound+volume, notifications, vibration, reset defaults.
- *Verify:* completion fires chime + notification + title flash; each toggle suppresses independently; durations clamp 1–180.

**Step 7 — Stats + history**
1. `StatsPanel` (today count, focused minutes, streak, 7-day bars), `HistoryList` (by day, empty state), `SidePanel` tabs.
- *Verify:* completing sessions updates stats instantly; 200-cap; empty states render.

**Step 8 — Shortcuts, polish, a11y**
1. `useKeyboardShortcuts` (ignore inputs/contenteditable/dialogs), `ShortcutsHelp`.
2. Reduced-motion, focus-visible, contrast pass, mobile bottom-sheet settings, hydration skeleton.
- *Verify:* shortcuts work and stay silent while typing; full keyboard-only path.

**Step 9 — CI/CD + deployment**
1. Add `.github/workflows/deploy.yml` (§3) and `.nojekyll` step.
2. Document one-time Pages setup in `docs/DEPLOY.md`.
3. Confirm `out/` works under a simulated `/repo/` sub-path.
- *Verify:* workflow YAML valid (`actionlint` if available); local static build loads assets with basePath; push to `main` deploys and the live Pages URL loads with working CSS/JS.

**Step 10 — Final verification**
1. `npm run lint`, `npm test -- --run`, `npm run build`.
2. Manual checklist: full pomodoro cycle through a long break; reload mid-run; theme persistence; notification-denied path; 320px layout; live Pages smoke test.
3. Update `docs/PLAN.md` with any deviations.

---

## 8. Verification Summary

- `npm run dev` → exercise all flows manually (checklist above).
- `npm run lint` + `npm run build` → zero TS/ESLint errors; static `out/` generated.
- `npm test -- --run` → pure-logic tests pass.
- Timer drift checked after 10+ min and after tab background/restore.
- **Deploy check**: CI green, Pages URL serves app with correct `basePath` assets, no Jekyll `_next` stripping.

---

## 9. Implementation Notes (deviations from the plan as built)

- **Fonts**: used a system/Inter font stack in CSS instead of `next/font/google`, so the build has no network dependency and CI builds are hermetic. A self-hosted Inter can be swapped in later if desired.
- **Lint script**: switched from the deprecated `next lint` to `eslint .` (flat config via `@eslint/eslintrc`) for Next 16 compatibility.
- **Elapsed-timer on reload**: a timer that was running when the page closed now completes naturally on load (the engine sees `endTime` in the past and logs the session) instead of being discarded — this matches expected Pomodoro behavior and is covered by the timestamp-based design.
- **Responsive ring**: the SVG ring is fluid (`width: 100%`, `max-width: 320px`, `aspect-ratio: 1`) rather than a fixed 320px box, so it never overflows at 320px viewports. Grid columns carry `min-w-0` to allow shrinking.
- **PWA / export-JSON** remain unimplemented nice-to-haves; not required for v1.
- **Added components** beyond the planned tree: `Sheet.tsx` (shared slide-over shell), `Stepper.tsx`, `Toggle.tsx`, `ThemeProvider.tsx` — small reusable primitives kept close to their consumers.

### Verified behavior (browser smoke test)

- Countdown accurate against wall clock (25:00 → 24:57 in ~3s); title reflects live time and "Paused" prefix.
- Start/Pause/Reset/Skip/±1min all mutate the store correctly; skip advances mode without logging.
- Full completion path logs a session with task label, advances to the correct next mode, and stats update instantly (sessions, focused minutes, streak) plus history entry.
- Keyboard shortcuts (Space/R/S/1/2/3/?) work and are ignored while typing in an input.
- Light/dark/system themes with no flash; settings sheet (desktop side-sheet) and shortcuts dialog render and scroll correctly.
- Static export verified under a simulated `/still-focus/` sub-path: CSS/JS load, timer renders, no console errors.

