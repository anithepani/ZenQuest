# ZenQuest — Adaptive Dual-Mode Task Workspace

> **CS344: Web Engineering (Fall 2026) — Lab 14: Task List Management Website (Open-Ended Lab)**  
> **Instructor:** Ms. Naema Asif | **Section:** A  
> **Team:** Aryan Zia (`505899`) · Rubait Zakariya (`532846`) · Muhammad Ahmed Masroor (`509847`)  
> **Live Demo:** _[Deploy `dist/` to Vercel / Netlify and paste URL here]_

---

## Concept: Three-State Reconciliation (`Zen` | `Auto` | `Arcade`)

Lab 14 presents two conflicting stakeholder requirement sets: a **calm, minimalist, light, fast, mobile-first** task app (**Set 1**) versus a **dark, vibrant, animated, richly controlled, gamified** app (**Set 2**).

**ZenQuest** reconciles both on **one shared Zustand reactive store** with **zero state or filter loss** when switching modes:

| Mode | Purpose | Key Characteristics |
| :--- | :--- | :--- |
| **Zen** *(Set 1)* | Calm capture & fast mobile execution | Light paper canvas (`#FAFAF9`), strictly 3 elements at rest (header, single-line smart quick-add, minimal rows), desktop hover actions + mobile Radix slide-up sheet (`≥44×44px` targets), `Cmd+K` command palette, zero gamification DOM, silent XP/streak tracking. |
| **Auto** *(Adaptive Bridge)* | Narrative reconciliation | Starts in calm **Zen Mode**. Completing **3 tasks** in a session fills a subtle 2px momentum line and automatically blooms into **Arcade Mode** via a native CSS View Transitions radial reveal, with toast actions to **Stay Arcade** or **Pin Zen** (deterministic persistent exit rule). |
| **Arcade** *(Set 2)* | Kinetic engagement & rich controls | Deep obsidian canvas (`#09090F`) with calibrated WCAG AA **OKLCH neon accents**, lazy-loaded (`React.lazy` + `Suspense` + `ArcadeErrorBoundary`) Bento HUD (Level/XP, Daily Goal ring, Streak flame, 7-day CSS bar chart), decaying Combo Multiplier (`1x→3x`), `@dnd-kit` drag-and-drop quest board, filter tabs, inline subtasks, 8 achievement badges, dynamic `canvas-confetti`, zero-asset Web Audio API SFX, and a **Focus Boss Timer** that dims back into a calm Zen spotlight (`+50 XP`). |

---

## Visual Showcase

| Zen Mode (Desktop) | Arcade Mode (Desktop — Auto Bloom + Combo + Confetti) |
| :---: | :---: |
| ![Zen Desktop](docs/screenshots/zen-desktop.png) | ![Arcade Desktop](docs/screenshots/arcade-desktop.png) |

| Zen Mobile (`375×812`) | Arcade Mobile (`375×812`) |
| :---: | :---: |
| ![Zen Mobile](docs/screenshots/zen-mobile.png) | ![Arcade Mobile](docs/screenshots/arcade-mobile.png) |

| Radix Slide-Up Detail Sheet | Focus Boss Timer (Zen Spotlight) | Achievement Badges |
| :---: | :---: | :---: |
| ![Mobile Sheet](docs/screenshots/mobile-sheet.png) | ![Focus Timer](docs/screenshots/focus-timer.png) | ![Badges Modal](docs/screenshots/badges-modal.png) |

---

## Architecture & Wireframes

![Architecture Diagram](docs/assets/architecture.png)

![Wireframes](docs/assets/wireframes.png)

---

## Requirement → Implementation → Evidence Matrix

| Requirement | Implementation | Verification / Evidence |
| :--- | :--- | :--- |
| **Set 1: Minimalist, clean, light** | `#FAFAF9` palette via CSS-first Tailwind v4 `@theme` tokens (`src/index.css`); strictly 3 resting elements (`Header`, `QuickCaptureBar`, `ZenTaskList`). | [zen-desktop.png](docs/screenshots/zen-desktop.png), [zen-mobile.png](docs/screenshots/zen-mobile.png) |
| **Set 1: Minimal text, few controls** | Natural-language quick-add (`!high #tag @today`) hides dropdowns (`src/utils/taskParser.ts`); power controls tucked in `Cmd+K` (`CommandPalette.tsx`); row editing in Radix slide-up sheet (`TaskDetailSheet.tsx`). | [QuickCaptureBar.test.tsx](src/components/common/QuickCaptureBar.test.tsx), [command-palette.png](docs/screenshots/command-palette.png), [mobile-sheet.png](docs/screenshots/mobile-sheet.png) |
| **Set 1: Mobile responsiveness & fast load** | `≥44×44px` tap targets, zero horizontal overflow on `375×812`, system font stack (`0ms` font block), lazy-loaded Arcade/overlays/confetti (`166.9 KB gz → 103.5 KB gz` eager JS). | **Mobile Lighthouse: 96 Perf / 100 A11y / 100 BP / 100 SEO** ([lighthouse-mobile.json](docs/lighthouse/lighthouse-mobile.json)); **Desktop: 100/100/100/100** ([lighthouse-desktop.json](docs/lighthouse/lighthouse-desktop.json)) |
| **Set 2: Rich dark vibrant UI & animations** | Obsidian `[data-mode="arcade"]` OKLCH accents, aurora gradient, CSS View Transitions circular reveal (`useModeTransition.ts`) with `prefers-reduced-motion` guard. | [arcade-desktop.png](docs/screenshots/arcade-desktop.png), [qa-results.json](docs/qa-results.json) (18/18 checks) |
| **Set 2: Variety of buttons & controls** | Filter tabs (`All`, `Active`, `Boss`, `Completed`), quest search, `@dnd-kit` drag reorder, inline subtasks, Focus Boss Timer, SFX toggle, JSON export, Clear done, Undo delete toast. | [SortableQuestList.tsx](src/components/arcade/SortableQuestList.tsx), [FocusBossTimer.tsx](src/components/arcade/FocusBossTimer.tsx) |
| **Set 2: Gamification (fun & addictive)** | XP by priority (`15/25/45`), progressive levels, daily goal ring, streaks, decaying combo multiplier (`1x→3x`), 8 unlockable badges, 7-day pulse bars, dynamic `canvas-confetti`, zero-asset Web Audio synthesizer (`soundEngine.ts`). | [useTaskStore.test.ts](src/store/useTaskStore.test.ts), [badges-modal.png](docs/screenshots/badges-modal.png) |
| **Creative reconciliation** | Shared Zustand store + silent Zen XP tracking + `Auto` mode 3-task bloom + deterministic pin-exit rule + Focus Timer reverse Zen spotlight + `aria-live="polite"` announcements + `ArcadeErrorBoundary`. | [useTaskStore.ts](src/store/useTaskStore.ts), [ModeAnnouncer.tsx](src/components/common/ModeAnnouncer.tsx), [qa-results.json](docs/qa-results.json) |
| **Rubric R3: Modern Solutions (CLO-4/PLO-5)** | React 19, TypeScript 6, Vite 6 dual-build, Tailwind CSS v4, Radix UI, Zustand `persist`, `@dnd-kit`, `cmdk`, `sonner`, `@number-flow/react`, `@formkit/auto-animate`, `vite-plugin-pwa`, ESLint 9, Vitest 3 + RTL, Lighthouse audits. | `tsc --noEmit` (0), `eslint .` (0 errors/warnings), `vitest run` (20/20 pass), [standalone-file-check.png](docs/screenshots/standalone-file-check.png) |
| **Rubric R4: Team Response (CLO-5/PLO-9)** | Balanced 3-member feature-branch Git workflow (`feat/core-engine`, `feat/zen-ui`, `feat/arcade-arena`, `docs/oel-report`), non-squash `--no-ff` merges, `Co-authored-by:` integration commits, explicit module ownership matrix. | [CONTRIBUTORS.md](CONTRIBUTORS.md), [Lab14_Description_Document.pdf](docs/Lab14_Description_Document.pdf) |

---

## Verified Performance & Optimization Summary

| Metric | Initial Build (Before) | Optimized Build (After) | Notes |
| :--- | :---: | :---: | :--- |
| **Eager Initial JS (gzipped)** | `166.9 KB` | **`103.5 KB` (-38%)** | Removed eager `motion` (`30.6 KB gz`), lazy-loaded `CommandPalette`, `TaskDetailSheet`, and moved `@number-flow/react` into lazy `ArcadeWorkspace`. |
| **Lighthouse Mobile — Performance** | `77` (TBT `920ms`) | **`96` (TBT `230ms`)** | 4× lower Total Blocking Time on 4× CPU / Slow 4G throttling. |
| **Lighthouse Mobile — Accessibility** | `96` | **`100`** | Removed `opacity-65` on completed rows so contrast stays ≥7:1 WCAG AAA. |
| **Lighthouse Mobile — Best Practices / SEO** | `100` / `91` | **`100` / `100`** | Added valid `public/robots.txt`. |
| **Lighthouse Desktop (All 4 Categories)** | `100 / 96 / 100 / 91` | **`100 / 100 / 100 / 100`** | FCP `0.3s` · LCP `0.3s` · TBT `20ms` · **CLS `0`**. |

### Production Chunk Split (`dist/assets/`)
- `index-*.js` — **103.5 KB gz** (React 19 + core Zustand + Zen UI)
- `index-*.css` — **11.0 KB gz** (Tailwind v4 Zen + Arcade OKLCH tokens)
- `overlay-vendor-*.js` — **22.6 KB gz** (lazy: Radix Dialog + `cmdk`)
- `dnd-vendor-*.js` — **14.8 KB gz** (lazy: `@dnd-kit`)
- `ArcadeWorkspace-*.js` — **12.7 KB gz** (lazy: HUD, Combo, Badges, Focus Timer, `@number-flow/react`)
- `confetti.module-*.js` — **4.2 KB gz** (dynamic `import()` on completion)
- `CommandPalette-*.js` (`2.6 KB gz`), `TaskDetailSheet-*.js` (`2.4 KB gz`), `backup-*.js` (`1.2 KB gz`)

---

## Setup, Dual-Build & Grading Instructions

### Option 1: Modern Dev / Production + PWA Build (Recommended)
```bash
npm install
npm run dev              # Local dev server with HMR
npm run typecheck        # tsc --noEmit (strict TS)
npm run lint             # ESLint 9 (0 errors, 0 warnings)
npm run test             # Vitest + React Testing Library (20 tests)
npm run build            # Optimized code-split build + PWA service worker -> dist/
npm run preview          # Serve dist/ over http://localhost:4173 (PWA active)
```

### Option 2: Zero-Server `file://` Standalone Preview (For LMS Grading)
```bash
npm run build:standalone # Outputs self-contained standalone/index.html (172.3 KB gz)
```
Double-click `standalone/index.html` directly in Chrome, Edge, or Firefox — no terminal or local server required.

> **Important Dual-Build Note:** `standalone/index.html` includes full Zen, Auto, and Arcade functionality (including `localStorage` persistence, drag-and-drop, focus timer, confetti, and synthesized Web Audio). **PWA / Service Worker offline caching is intentionally disabled in `vite.preview.config.ts`** because browsers block Service Worker registration on `file://` origins. Use the standard `npm run build` (`dist/`) HTTP/HTTPS deployment for full installable PWA and Service Worker behavior.

---

## Keyboard Shortcuts & Smart Syntax

- **Shortcuts:** `N` Focus quick-add · `⌘K` / `Ctrl+K` or `/` Command Palette · `Esc` Close overlays
- **Quick-Add Tokens:** `!high` / `!boss` (`+45 XP`) · `!med` (`+25 XP`) · `!low` / `!side` (`+15 XP`) · `#tag` (up to 4) · `@today` / `@tomorrow` / `@next-week` / `@YYYY-MM-DD`

---

## Team Contributions

| Member | Reg. No. | GitHub | Branch | Key Commits & Ownership |
| :--- | :--- | :--- | :--- | :--- |
| **Aryan Zia** | `505899` | `@anithepani` | `feat/core-engine` | Core engine, dual-build, parser, validator, Web Audio, Zustand store, unit tests (`9f9b354` .. `543d447`) |
| **Rubait Zakariya** | `532846` | `@Rubaitzk` | `feat/zen-ui` | FOUC guard, Tailwind v4 tokens, View Transitions, shortcuts, `ModeSwitcher`, `QuickCaptureBar`, `CommandPalette`, Zen UI, Radix sheet, RTL test (`f56b45b` .. `ed1bedf`) |
| **Muhammad Ahmed Masroor** | `509847` | `@ahmad-masroor` | `feat/arcade-arena` | PWA icons, `GamificationHUD`, `ComboMeter`, `BadgesModal`, `FocusBossTimer`, `@dnd-kit` `SortableQuestList`, lazy `ArcadeWorkspace` (`d338056` .. `e790094`) |

See [CONTRIBUTORS.md](CONTRIBUTORS.md) and [docs/Lab14_Description_Document.md](docs/Lab14_Description_Document.md) for full details.

---

## Design Inspiration (Original Implementation)
ZenQuest contains 100% original code authored for CS344. Visual patterns drew conceptual inspiration from minimalist productivity tools (Things 3, Linear, Raycast, shadcn/ui) and gamified habit trackers (Habitica, Duolingo, Trophy UI).
