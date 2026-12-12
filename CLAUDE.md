# DeanOS

Read `docs/BRIEF.md` before any change. It holds the design system, the
phases and the codebase gotchas.

## Where we are (resume here)
Last updated 2026-12-07. Read this, then docs/BRIEF.md, before doing anything.

- **Live site** (deancimatu.com, from `main`): phases 0 to 4 (PR #1),
  Phase 5 slice 1 (PR #2: user select, per-profile colours, no mobile)
  and the fixes in PR #3 below.
- **Branch for this work:** `redesign/profiles`, merged into `main`. Start
  the next slice on a new branch from `main`. It contains:
  - an abandoned colourful-themes experiment (Synthwave/Arcade). Dean
    found it tacky and AI-generated; it has since been removed again
  - the rewritten brief (distro with two profiles)
  - mobile removed (phones go to deancimatu.com; PhoneNotice.tsx)
  - the wallpapers folder `src/assets/wallpapers` + `npm run wallpapers`
  - the user-select screen (`src/components/UserSelect.tsx`) with
    Guest and Dean profiles. `systemStore.profile` sets
    `data-theme="guest" | "dean"` on <html> (src/main.tsx); palettes
    are in tokens.css.
- **Live since PR #3** (`redesign/fixes-icons`): pipes.sh + cmatrix in
  the terminal (terminal/ProgramCanvas.tsx), minimise keeps windows
  mounted and plays a genie animation into the taskbar, Weather layout
  fix, rounded vector icons (os/Icon.tsx; pixel icons removed), and the
  Browser startpage + "open in new tab" card. Next Browser steps are in
  the brief (reader views, then snapshots). Games are placeholders until
  Dean provides Pico-8 / Godot web exports.
- **Live since PR #4** (`redesign/apps-kit`, which includes
  `redesign/layouts`): Phase 5 slice 2 and the first pass of slice 3.
  Guest = GNOME Shell layout (top bar, dock, header bars); Dean = riced
  waybar, tiling gaps, yellow focus border. Shell parts in
  components/shell, free space in lib/workArea.ts. Per-profile radius,
  --font-chrome and --sidebar-bg tokens. Login shows no user descriptions;
  the password hint appears only after a wrong attempt.
- **Live since PR #5** (`redesign/guest-basic`): Guest is a plain
  default desktop (one light bottom panel, shell/GuestPanel.tsx; the GNOME
  top bar and dock are gone). Dean's desktop icons are bare Gruvbox glyphs
  (GlyphIcon in os/Icon.tsx). Wallpapers are CSS gradients from --wall-*
  tokens. The logged-in user name follows the profile (hooks/useProfile.ts).
- **Merged as PR #6:** colour on Dean's profile, per-user login page,
  faster minimise.
- **Merged as PR #7:** Music, Code Runner and Calculator restyled; lock
  screen per profile (GNOME calm / hyprlock); pixel font fully retired.
- **Merged as PR #8** (`redesign/login-flush`): login previews each
  user's look on hover with a top-down pour (View Transitions), and the
  hovered user is highlighted.
- **Merged as PR #9** (`redesign/nerd-glyphs`, 2026-12-12): Dean
  picked Nerd Font glyphs for his profile (os/nerdGlyphs.ts, font in
  src/assets/fonts). Then Phase 6: one welcome notification, facts
  (résumé, bio, projects, DeanOS.md, neofetch), copy pass, and an
  accessibility pass (axe-core: 0 violations on 16 screens per
  profile, nothing unreachable by Tab).
- **Merged as PR #10** (`redesign/green-launcher`): login hover bug
  fixed, one email everywhere (deancimatu@gmail.com), green accent
  (bright_aqua), grass block launcher button, green bar icons, a
  rofi-style launcher on Dean's profile (shell/Launcher.tsx) and the
  résumé rebuilt from Dean's CV.
- **Merged as PR #11** (`redesign/workspaces`): four workspaces on
  Dean's bar (Alt+1-4, Alt+Shift+1-4 to move a window).
- **Merged as PR #12** (`redesign/pacman`): a pretend pacman in the
  terminal (terminal/packages.ts) with snake and cowsay to install.
- **Merged as PR #13** (`redesign/reader-views`): Browser reader views
  for Wikipedia, Hacker News and GitHub; LinkedIn and MDN removed from
  the Browser; snapshots dropped.
- **On `redesign/notifications` (local, not pushed):** notifications
  fixed (pop-ups no longer delete them, the list works with a mouse,
  mark read on open, do not disturb, no placeholder toasts). Waiting
  for Dean's review.
- **Experience:** résumé, bio, skills and projects come from Dean's CV
  (~/Downloads/Dean_CV.pdf, Nov 2026), committed on
  PR #10. The freelance and intern jobs from commits
  80880e8 and c5264d5 (April 2026) were never real; never bring them back.
- **Next:** the spec is done apart from items waiting on Dean (photos,
  game exports). Phase 7 ideas are optional (dotfiles window, Konami
  code, achievements, startup chime).
- **Waiting on Dean:** his photos in `src/assets/wallpapers` (run
  `npm run wallpapers` before committing them; the repo is public).
- **Preview:** `npx vite --host` gives http://localhost:5173 (phones are
  redirected away now, so test on desktop only).

## How Dean likes to work
- Explain the reason behind non-obvious changes; he is learning.
- One commit per step. Show the local preview before pushing; push or
  merge only when he says so. Never add Claude as author or co-author.
- He dislikes looks that feel tacky, neon, immature or AI-generated. He
  wants an authentic Linux-distro feel, with fun coming from features
  and personal touches (his photos), not colour.
- Barebones and cohesion before new features. Every app must match its
  profile; nothing may keep its own look.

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
