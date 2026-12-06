# Still — Focus Reminder Countdown

A calm, beautiful Pomodoro-style focus timer that runs entirely in your browser. Start a focus block, take restorative breaks, and watch your streak build — no account, no backend, no clutter.

![Light and dark themes](docs/preview.svg)

## Features

- **Three modes** — Focus, Short Break, Long Break, each with its own accent color.
- **Accurate countdown** — driven by a target timestamp, so it never drifts and survives tab throttling and reloads.
- **Auto-cycle** — automatically moves Focus → Break → Focus, with a long break every N focus blocks and an optional auto-start.
- **Progress ring** — a large, mode-tinted circular ring with tabular numerals.
- **Session log & stats** — today's sessions and focused minutes, a daily streak, a 7-day bar chart, and a searchable-by-eye history.
- **Task label** — name what you're focusing on; it's saved with each session.
- **Alerts** — a generated Web Audio chime, optional desktop notifications, and vibration (all independently toggleable).
- **Themes** — light / dark / system with no flash on load.
- **Keyboard shortcuts** — `Space`, `R`, `S`, `1/2/3`, `?`. Ignored while typing.
- **Accessible & responsive** — AA contrast, reduced-motion support, works from 320px up.

## Tech stack

Next.js 15 (App Router, static export) · TypeScript · Tailwind CSS v4 · Zustand (persisted) · next-themes · Vitest.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

> Note: if your shell exports `NODE_ENV=production`, run `NODE_ENV=development npm run dev` so PostCSS/Tailwind load correctly in dev.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build the static site into `out/` |
| `npm run lint` | Lint with ESLint |
| `npm run test:run` | Run unit tests once (`npm test` for watch mode) |

## Deploying

The app deploys to **GitHub Pages** automatically via GitHub Actions on every push to `main`. See [docs/DEPLOY.md](docs/DEPLOY.md) for one-time repository setup and how the sub-path `basePath` is derived.

## Project docs

- [docs/FEATURES.md](docs/FEATURES.md) — feature analysis and scope.
- [docs/PLAN.md](docs/PLAN.md) — implementation plan and notes.
- [docs/DEPLOY.md](docs/DEPLOY.md) — Pages deployment.
