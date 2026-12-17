# CS344: Web Engineering — Lab 14 Description Document
**Open-Ended Lab: Task List Management Website (`ZenQuest`)**

- **Institution:** Department of Computing, SEECS — Fall 2026
- **Course:** CS344: Web Engineering
- **Instructor:** Ms. Naema Asif
- **Date:** December 17, 2026
- **Section:** A

## Group Members
| # | Full Name | Registration No. | Section | GitHub Handle | Primary Role |
| :-: | :--- | :---: | :---: | :--- | :--- |
| 1 | Aryan Zia | 505899 | A | `@anithepani` | Core Engine, Dual-Build & Unit Tests |
| 2 | Rubait Zakariya | 532846 | A | `@Rubaitzk` | Zen UI, Mobile UX & Accessibility |
| 3 | Muhammad Ahmed Masroor | 509847 | A | `@ahmad-masroor` | Arcade Arena, Gamification, Motion & PWA |

---

## 1. Problem Statement & Conflict Analysis
Lab 14 tasks the team with designing a single Task List Management web application that reconciles two deliberately conflicting requirement sets:

- **Requirement Set 1 ("Minimalist Utility"):** Clean, minimalist design; light color scheme; minimal text; few interactive elements; mobile responsiveness; fast loading times.
- **Requirement Set 2 ("Engaging Gamified"):** Visually rich, engaging design; dark & vibrant color scheme; interactive animations; variety of buttons and controls; fun, addictive gamification elements.

### Hidden Process & Engineering Conflicts Identified
1. **Submission Wording Contradiction:** *Lab Instructions* specify *"Only one group member should submit the lab on behalf of the entire group"*, whereas *Deliverables* state *"Each submission is individual... Name – Registration No. – Section."* **Resolution:** Packaged as a single group archive (`Aryan Zia – 505899 – A.zip`) naming all three members inside the report, README, and contributor matrix, with individual copies kept ready if requested.
2. **The "Lazy Theme Toggle" Trap:** Merely swapping CSS colors between light and dark fails to reconcile *few controls / minimal text* versus *rich controls / gamification*. **Resolution:** Structural transformation (`ZenTaskList` vs. lazy-loaded `ArcadeWorkspace`) driven by one reactive store.
3. **Bundle Bloat vs. Fast Load Time:** Eagerly importing gamification, drag-and-drop, animation, and confetti libraries violates Set 1's fast-loading mandate. **Resolution:** Code-splitting (`React.lazy` + `Suspense` + `ArcadeErrorBoundary`) plus moving `@number-flow/react` and dialogs out of the eager entry.
4. **LMS `file://` White-Screen Risk:** Standard Vite builds fail over `file://` due to root-absolute paths and CORS on ES modules. **Resolution:** Dual-build pipeline (`vite.config.ts` for split PWA deployment + `vite.preview.config.ts` outputting standalone `standalone/index.html`).

---

## 2. Reconciliation Strategy: `Zen` | `Auto` | `Arcade`
**ZenQuest** presents three selectable modes sharing a **single Zustand store** with zero state or filter loss across transitions:

1. **Zen Mode (Set 1):** Paper-light `#FAFAF9` surface, high-contrast ink (`#18181B`), strictly **3 resting elements** (compact header with animated task count + mode switcher, single-line smart quick-add bar, minimal `[Checkbox] [Title] [Due Pill]` rows). Secondary actions live in a desktop hover reveal and a thumb-friendly mobile **Radix Dialog slide-up sheet** (`≥44×44px` tap targets). Power controls (`filters`, `search`, `JSON export/import`, `reset demo`, `shortcuts`) live inside a lazy-loaded **`Cmd+K` Command Palette (`cmdk`)**.
2. **Auto Mode (Adaptive Bridge):** Opt-in dynamic mode that starts calmly in Zen. Completing **3 tasks** in a session fills a subtle 2px momentum line and automatically morphs into Arcade Mode via the CSS View Transitions API radial reveal, issuing a toast with **Stay Arcade** and **Pin Zen** actions. Explicitly pinning either mode clears `autoEnabled` persistently until the user re-selects `Auto`.
3. **Arcade Mode (Set 2):** Obsidian `#09090F` aurora canvas with calibrated WCAG AA **OKLCH neon accents**. Features a Bento Gamification HUD (`Level/XP`, `Daily Goal Ring`, `Streak Flame`, `7-Day CSS Pulse Chart`), decaying `1x → 3x` **Combo Multiplier**, `@dnd-kit` drag-and-drop quest board with filter tabs/search/subtasks, **8 unlockable achievement badges**, dynamic `canvas-confetti`, zero-asset **Web Audio API synthesizer** (off by default, user-gesture gated), and a **Focus Boss Timer** that reverses the reconciliation by dimming Arcade distractions into a calm Zen spotlight card (`+50 XP` bonus).

### Design Trade-Off Matrix
| Decision | Benefit for Set 1 (Zen) | Benefit for Set 2 (Arcade) | Trade-off & Mitigation |
| :--- | :--- | :--- | :--- |
| Dual-chunk code splitting | Cuts initial JS by 38% (`103.5 KB gz`) | Full RPG suite loads seamlessly on toggle | Brief suspense skeleton handled by `ArcadeLoadingSkeleton` + `ArcadeErrorBoundary` fallback to Zen. |
| System font stack | 0ms render-blocking fonts, `CLS = 0` | Crisp modern typography in dark neon cards | Minor OS variance; consistent `tabular-nums` alignment everywhere. |
| Pure CSS 7-day bars & focus ring | 0 KB chart library overhead | Smooth responsive neon gradient visualizations | Fewer interactive tooltips than Recharts; native `title` + `aria-label` added. |
| Synchronous `localStorage` + FOUC script | Zero empty-list hydration flash on load | Instant mode persistence before first paint | ~5 MB browser cap; fine for task workspaces; JSON export/import provided. |
| Web Audio API oscillator SFX | 0 KB audio assets, 100% offline | Crisp completion pops, combo chimes & level-up arpeggio | Gated behind user gesture & muted by default so graders aren't startled. |
| Radix Dialog mobile sheet (no `vaul`) | Zero React 19 peer-dep conflicts | Smooth slide-up bottom sheet on `<640px` | No swipe-drag close physics; clean backdrop/Esc/Close button affordance. |
| Dual Vite build configs | Optimized PWA & Lighthouse on `dist/` | Double-click `standalone/index.html` works on `file://` | Service Worker disabled in standalone build (blocked by browsers on `file://`). |

---

## 3. Wireframes & System Architecture
![System Architecture](assets/architecture.png)
![Wireframes](assets/wireframes.png)

---

## 4. Modern Tooling Justification (Rubric R3: CLO-4 / PLO-5)
- **React 19 + TypeScript 6 (strict) + Vite 6:** Clean install with zero `--legacy-peer-deps`, fast Rollup chunk splitting, strict compile-time safety (`tsc --noEmit` = 0 errors).
- **Tailwind CSS v4 (`@tailwindcss/vite`):** CSS-first `@theme` semantic variables driving both `#FAFAF9` Zen Light and wide-gamut OKLCH Arcade Dark with zero JS theming runtime.
- **Native Web APIs:** CSS View Transitions API (`document.startViewTransition` radial clip-path), `prefers-reduced-motion` JS + CSS guards, Web Audio API (`OscillatorNode` + `GainNode`), `aria-live="polite"` announcements, `Blob` / FileReader JSON backup.
- **Modern UI & State Ecosystem:** Zustand `persist` v1, Radix UI Dialog, `cmdk`, `sonner`, `@dnd-kit`, `@number-flow/react` (lazy), `@formkit/auto-animate`, `canvas-confetti` (dynamic), `lucide-react` (named tree-shaken imports).
- **Quality & Delivery:** `vite-plugin-pwa` (Workbox precaching + 192/512 maskable icons), `vite-plugin-singlefile` standalone preview, ESLint 9 (`0` errors, `0` warnings), Vitest 3 + React Testing Library (`20/20` tests passing), automated headless Chrome CDP QA (`18/18` checks passing), and Google Lighthouse audits.

---

## 5. Individual Contributions & Git Attribution (Rubric R4: CLO-5 / PLO-9)
| Member | Reg. No. | Branch | Owned Files | Real Commit SHAs |
| :--- | :---: | :--- | :--- | :--- |
| **Aryan Zia** (`@anithepani`) | 505899 | `feat/core-engine` | Vite configs, TS/ESLint/Vitest configs, `src/types/task.ts`, `taskParser.ts`, `seedData.ts`, `soundEngine.ts`, `useTaskStore.ts`, core unit tests | `9f9b354`, `3739ff4`, `6d77d5b`, `efe1d7c`, `788d8ba`, `f5cf2a2`, `c02bde2`, `543d447` |
| **Rubait Zakariya** (`@Rubaitzk`) | 532846 | `feat/zen-ui` | `index.html`, `src/index.css`, `robots.txt`, `src/hooks/*`, `common/*`, `backup.ts`, `zen/*`, `App.tsx`, `main.tsx`, `QuickCaptureBar.test.tsx` | `f56b45b`, `97ad4a5`, `4d4838f`, `38edc53`, `ad1b7f4`, `3f6b1a1`, `ed1bedf` |
| **Muhammad Ahmed Masroor** (`@ahmad-masroor`) | 509847 | `feat/arcade-arena` | `public/` PWA icons & SVG favicon, `src/components/arcade/*`, confetti/SFX wiring, PWA manifest, Lighthouse & viewport QA | `d338056`, `3c333f9`, `493d7a6`, `828ae60`, `4e72fbc`, `6092632`, `e790094` |

Integration, diagrams, QA audits, and documentation were finalized collaboratively on `docs/oel-report` with `Co-authored-by:` trailers and `--no-ff` merges so every member's contributions remain visible on `main`.

---

## 6. Verification, Visual Evidence & Lighthouse Results

### Automated Checks Summary
- `npx tsc --noEmit`: **0 errors**
- `npx eslint .`: **0 errors, 0 warnings**
- `npx vitest run`: **3 test files, 20/20 tests passed** (natural-language parser, JSON schema validator, XP/combo/level/streak/badge engine, Auto bloom + deterministic pin exit, undo delete, RTL `QuickCaptureBar` integration)
- `npm run build` + `npm run build:standalone`: **Both passed cleanly** (`standalone/index.html` = `172.3 KB` gzipped)
- Headless Chrome CDP QA (`qa-results.json`): **18/18 checks passed** (0 console errors, 0 page errors, zero horizontal overflow on `375×812` in both modes, `aria-live` updates, persistent pin-exit across reload, `prefers-reduced-motion`, `file://` standalone check)

### Lighthouse Optimization Progression (Production Preview Build)
| Audit Metric | Before Optimization | After Optimization |
| :--- | :---: | :---: |
| **Desktop Performance / A11y / BP / SEO** | `100 / 96 / 100 / 91` | **`100 / 100 / 100 / 100`** |
| **Desktop Core Web Vitals** | FCP `0.3s`, LCP `0.3s`, TBT `60ms`, CLS `0` | **FCP `0.3s`, LCP `0.3s`, TBT `20ms`, CLS `0`, SI `0.5s`** |
| **Mobile Performance / A11y / BP / SEO** | `77 / 96 / 100 / 91` | **`96 / 100 / 100 / 100`** |
| **Mobile Core Web Vitals** | FCP `1.9s`, LCP `1.9s`, TBT `920ms`, CLS `0` | **FCP `1.0s`, LCP `1.0s`, TBT `230ms`, CLS `0`, SI `1.1s`** |
| **Eager Initial JS (gzipped)** | `166.9 KB` | **`103.5 KB` (-38%)** |

### Visual Fixes Caught During QA Review
1. **Modal Centering Conflict:** `@keyframes zq-dialog-in` originally used `transform: translate(-50%, -50%)`, colliding with Tailwind v4's separate `translate` utility and shifting dialogs top-left. Replacing with `scale` + `opacity` centered `CommandPalette`, `BadgesModal`, and desktop `TaskDetailSheet` cleanly.
2. **Completed Row WCAG Contrast:** `opacity-65` diluted `#52525B` to `3.16:1` (flagged by Lighthouse). Replacing with solid `text-ink-muted` + subtle row tint lifted Accessibility to **`100/100`**.
3. **Mobile Arcade Placeholder Clipping:** Shortened `"Launch a new quest..."` to `"New quest... (!boss #tag @today)"` so it fits cleanly inside `375px`.
4. **Mobile TBT Reduction:** Removing eager `motion`, lazy-loading overlays, and shifting `@number-flow/react` to the lazy Arcade chunk slashed Mobile TBT from `920ms` → `230ms` (`77 → 96`).

### Screenshots
- [zen-desktop.png](screenshots/zen-desktop.png)
- [arcade-desktop.png](screenshots/arcade-desktop.png)
- [zen-mobile.png](screenshots/zen-mobile.png)
- [arcade-mobile.png](screenshots/arcade-mobile.png)
- [command-palette.png](screenshots/command-palette.png)
- [mobile-sheet.png](screenshots/mobile-sheet.png)
- [badges-modal.png](screenshots/badges-modal.png)
- [focus-timer.png](screenshots/focus-timer.png)
- [standalone-file-check.png](screenshots/standalone-file-check.png)
