# DeanOS

Read `docs/BRIEF.md` before any change. It holds the design system, the
phases and the codebase gotchas.

## Rules
- Work on a branch, one phase at a time. Stop at the end of each phase and
  wait for Dean's go-ahead.
- No Claude attribution in commits or PRs (no Co-Authored-By lines). Dean
  pushes.
- Each phase ends with `npm run build` and `npm run lint` passing.

## Baseline (Phase 0, 2026-12-06, commit 1f4da2d)
| Check                              | Result                          |
|------------------------------------|---------------------------------|
| `npm run build`                    | Passes; one JS chunk, 634.35 KB (180.83 KB gzip) |
| `npm run lint`                     | 12 errors, 8 warnings           |
| Hex colour literals in `src`       | 897, across 56 files            |
| Inline `style={{` objects          | 778                             |
| `Ubuntu` references                | 63                              |
| `Inter` font references            | 46                              |
| `onMouseEnter` hover handlers      | 55                              |
| Lines containing emoji             | 61                              |

Lint errors at baseline: unused vars (NotFoundPage, windowStore), empty
blocks (sounds.ts x2), unused expression (MobileAppIcon), setState in effect
(NotificationBell) and React Compiler ref/memo rules in several components.

## Phase 1 result (tokens and fonts)
| Check                              | Baseline | After Phase 1 |
|------------------------------------|----------|---------------|
| `npm run lint` errors / warnings   | 12 / 8   | 0 / 8         |
| Hex colours outside tokens.css     | 897      | 0, except the old Browser pages (deleted in Phase 3), index.html theme-color and manifest.json (neither can read CSS variables) |
| `Ubuntu` / `Inter` references      | 63 / 46  | 0 outside the old Browser pages |
| JS hover handlers                  | 55       | 0 outside the old Browser pages |
| Main JS chunk                      | 634 KB   | 649 KB        |

How styling works now:
- Tokens: `src/styles/tokens.css`. Inline styles use `var(--token)`.
- `src/styles/color.ts`: `alpha(color, percent)` for see-through colours,
  `resolveToken()` for canvas code that cannot read `var()`.
- Hover and focus: `hv-*` classes in `src/styles/interactive.css`. The class
  owns the property; the inline style passes `--bg`/`--bg-hover` and so on.
  Never mutate styles in onMouseEnter/onMouseLeave.
- The 8 remaining lint warnings are run-once effects (boot, login); adding
  the deps would make them re-run.

## Phase 2 result (skin)
- Build and lint pass (0 errors, the same 8 run-once warnings).
- Main JS chunk: 634 KB, same as the baseline (Phase 4 lazy-loading brings it under 500 KB).
- 38 screens screenshotted at 1440x900 and 390x844. A scripted audit
  finds nothing clickable that Tab cannot reach, except the old Browser
  pages (deleted in Phase 3) and the screensaver (any key closes it).

Conventions added in Phase 2:
- Icons: every icon is pixel art in `src/components/os/pixelIcons.ts`
  (one character per pixel), drawn by `PixelIcon` (UI, uses currentColor)
  and `AppIcon` (glyph on a raised tile). No emoji, no vector icons.
- Wallpapers: `src/lib/wallpaper.ts` paints dithered wallpapers from the
  tokens on a canvas. Login, lock and mobile share the chosen one.
- Anything clickable is a `<button>` (use `btn-reset` to strip its look).
  Text fields that wrap an icon or button use the `field` class so the
  focus ring goes round the whole field.
- Status colours mean something: `statusColor(type)` for notifications;
  never use red, yellow, green or blue as decoration.

## Phase 3 result (Browser app)
- Browser loads `HOME_URL` from `src/config.ts` in a sandboxed iframe, with
  back, forward, reload, home, address bar, bookmarks and "Open in new tab".
- deancimatu.com sends no framing headers, but until the domains move it
  serves DeanOS, so the home page shows DeanOS inside itself.
- Blocked frames can't be detected (they still fire `load`), so
  `FRAME_BLOCKED_HOSTS` lists hosts whose headers were checked; they go
  straight to the fallback. Unknown sites time out to it after 8 seconds.
- Old portfolio pages deleted; no file imports them. Main chunk 607 KB.
- Phase 6 must replace the stale "CV is live, open Browser -> CV"
  notification in Desktop.tsx (Phase 5 rewrites those notifications).

## Phase 4 result (desktop features)
- `src/data/appRegistry.ts` lists every app; `openApp()` in `src/lib/launch.ts`
  is the only way to open one (it cascades windows and reuses remembered
  positions). Start menu, search, terminal and shortcuts all use it.
- Shortcuts live in `src/lib/shortcuts.ts` (key handling and the Help
  window read the same list). OS-reserved keys have alternatives.
- Window memory and settings persist through `src/lib/storage.ts`
  (never throws). Open windows reset on reload by design.
- `tsconfig.json` now references `tsconfig.app.json`; before Phase 4 the
  build type-checked with a stray config and skipped the strict checks.
- Main JS chunk 136 KB (was 634 KB at baseline).

Mobile decisions:
- Search: the app drawer already searches apps; desktop files live in the
  mobile Files app, so drawer search stays apps-only.
- Keyboard shortcuts, edge snapping, window memory: desktop only (no
  windows on mobile).
- Terminal `open`: desktop only (mobile has no terminal app).
- Settings persistence and lazy loading: both.
