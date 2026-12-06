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
