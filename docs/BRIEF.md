# DeanOS brief

## What DeanOS is
DeanOS is a fun, explorable desktop in the browser: a custom-skinned Linux
distro with a retro games-console flavour. It is a playground, not a portfolio.
People boot it, log in, poke around, play games and find easter eggs.

Dean's real personal website is a separate project at https://deancimatu.com.
DeanOS shows it inside its Browser app. DeanOS itself moves to
https://os.deancimatu.com.

## Decisions already made
- Same structure and flow as today: boot sequence, login, desktop, start menu,
  windows, tray, apps. Restyle and extend; keep the shape.
- The boot sequence always plays in full. It is part of the experience.
- Login keeps the password and its visible hint, and gains a
  "Continue as guest" button beside it.
- The retro console is a flavour inside a Linux-style desktop: colours,
  icons, sounds, small touches. The desktop stays a desktop.
- The built-in portfolio pages (src/components/apps/browser/*Page.tsx) are
  retired once the Browser app loads the live personal site.

## Working with Dean
- Dean is a final-year CS student learning to be a software engineer. Explain
  the reason behind any non-obvious change in a sentence or two so the diff
  teaches something.
- Work on a branch. Finish one phase, show Dean the result (screenshots for
  visual work), and wait for his go-ahead before the next phase.
- Ask before deleting a feature, adding a dependency, or changing the
  deployment setup.
- Copy is plain, short and in sentence case. No em dashes.

## Codebase gotchas
Things the config and file tree will not tell you:
- Styling is almost entirely inline `style={{}}` objects (~780 of them) with
  hex values copied by hand. There is no Tailwind, despite what older notes say.
- Hover effects are done by mutating styles in onMouseEnter/onMouseLeave, so
  keyboard users never see them. Replace with CSS :hover and :focus-visible.
- 'Ubuntu' is referenced ~60 times but never loaded; index.html loads only
  Inter and JetBrains Mono. Most headings currently render in a system fallback.
- Desktop and mobile are two separate trees. App.tsx renders either DesktopOS
  or MobileOS, never both (mounting both broke iOS Safari). Mobile has its own
  registry (src/mobile/data/mobileAppRegistry.ts) and store. Every visible
  change needs doing on both sides, or deliberately skipped on mobile.
- src/data/appRegistry.ts is the source of truth for desktop apps.
- windowStore is not persisted; windows reset on reload.
- Terminal commands live in one switch statement in Terminal.tsx.
- Fake boot (POST) lines are in Boot.tsx; timed welcome notifications are in a
  useEffect in Desktop.tsx and contain stale facts.
- Deployed on AWS Amplify. SPA rewrites are in amplify.yml and
  public/_redirects. amplify.yml sets Cache-Control: no-cache on every file,
  including hashed assets.
- Baseline: `npm run lint` reports 12 errors and 8 warnings; the build emits
  one 634 KB JS chunk.

## Design system
One token file (CSS custom properties) is the single source of truth. Every
colour, font, size, radius, shadow and duration comes from it.

Colour
| Token          | Hex     | Use                                    |
|----------------|---------|----------------------------------------|
| bg             | #22212B | Desktop and wallpaper base             |
| surface        | #2D2C38 | Windows, panels, menus                 |
| raised         | #3A3946 | Hover, title bars, raised controls     |
| text           | #EDEBF2 | Primary text                           |
| muted          | #A3A0B3 | Secondary text, captions               |
| red            | #E5484D | Errors, destructive actions, close     |
| yellow         | #F5C542 | Warnings                               |
| green          | #00FF88 | Success (shared with the boot screen)  |
| blue           | #00D4FF | Focus ring, selection, active window, logo (cyan, shared with boot) |

The four status colours are the console's face buttons. Each has one job;
use them for meaning, never as decoration.

The boot screen keeps the original neon-terminal look (black, cyan ASCII
logo, neon green OK). Its cyan and green are the same values as blue and
green above, so boot, login and desktop read as one system; the DeanOS
logo is cyan everywhere.

Type
- Atkinson Hyperlegible Next: all UI text.
- Pixelify Sans: the DeanOS logo and the taskbar clock only. The desktop boot
  keeps its cyan ASCII-art logo; the mobile boot uses the Pixelify logo in cyan.
- JetBrains Mono: the terminal and code views only.
- Sentence case everywhere. Headings sized from one scale.

Shape and motion
- Two radii: 8px for windows and menus, 4px for controls.
- Motion answers a user action (open, close, minimise, snap). The boot
  sequence is the one scripted moment. Honour prefers-reduced-motion.

Look and feel
- Clean, flat surfaces; depth comes from the bg/surface/raised steps.
- One icon family: pixel-grid SVGs drawn on a 16px or 32px grid. Emoji are
  replaced everywhere.
- Wallpapers: dithered pixel-art gradients built from the palette.
- Each piece of text earns its place: one heading per window, plain labels.

## Phases
Each phase ends with `npm run build` and `npm run lint` passing.

### Phase 0: baseline
Branch, run build and lint, record the results, write a short CLAUDE.md
pointing to this brief.
Done when: CLAUDE.md exists and the baseline numbers are recorded.

### Phase 1: tokens and fonts
Create the token file, load the three fonts, move inline styles onto tokens,
replace JS hover handlers with CSS. Start with Window, Desktop, StartMenu,
the taskbar and tray, then the apps, then mobile.
Done when: a search for hex colour literals outside the token file finds
nothing, 'Ubuntu' and 'Inter' appear nowhere, and lint errors are zero.

### Phase 2: skin
Apply the design system: pixel icon set, wallpapers, window chrome, start
menu, tray, notifications, login (with guest button), lock screen, boot
splash in Pixelify Sans. Visible focus ring in blue on every control.
Remove user-scalable=no from index.html.
Done when: every screen has been screenshotted at 1440x900 and 390x844 and
shown to Dean, and every interactive element is reachable by Tab.

### Phase 3: Browser app
Turn the Browser app into a mini browser that loads the personal site URL
(a config constant, default https://deancimatu.com) in an iframe: address
bar, back, forward, reload, home, bookmarks. When framing is blocked or the
site fails to load, show a clear message and an "Open in new tab" button.
Then remove the old built-in pages.
Done when: the live site loads in a window on desktop and mobile, the
fallback has been tested against a URL that blocks framing, and no file
imports the old pages.

### Phase 4: desktop features
- Start menu search across apps and desktop files.
- Shortcuts: Super opens the start menu, Alt+Tab cycles windows,
  Super+arrows snap windows. Browsers reserve some combos; where one is
  captured, offer an alternative and list all shortcuts in a Help window.
- Edge snapping by dragging a window to the screen edges.
- Persist window positions and settings in localStorage, wrapped in
  try/catch.
- Terminal: `open <app>` launches any registry app; `help` lists everything.
- Lazy-load apps and games so the main bundle shrinks.
Done when: each feature works on desktop, mobile either supports it or
deliberately hides it, and the main JS chunk is under 500 KB.

### Phase 5: fun
- Achievements as toasts (first terminal command, first game, found the
  Konami code, opened every app), with an Achievements window listing them.
- Konami code easter egg.
- Gamepad API: move focus between icons and windows, A opens, B closes.
- Startup chime after boot, respecting the volume setting.
- Playful system notifications in place of the stale fact-based ones.
- Ideas for later: game high scores, more small games, a themes picker.
Done when: Dean has tried each one and signed off.

### Phase 6: content and checks
Update anything that states facts: Terminal commands (projects, skills,
contact, neofetch), desktop .md files, resume.txt, fileContents.ts.
Rewrite copy plainly, then review it with the unslop or slop-stopper skill.
Run an accessibility pass (ui-ux-behaves:review or design:accessibility-review).
Done when: every fact below is reflected, and the review findings are fixed
or listed for Dean.

## Facts that must be correct
- Dean Cimatu, final-year BSc Computer Science, Middlesex University London,
  graduating June 2027.
- Founder and President of the MDX CS Academic Society; Course Ambassador.
- Formula Student AI: logistics and management role.
- Links: deancimatu.com, github.com/Dean-Cimatu, linkedin.com/in/dean-cimatu.
- Offline projects (mention as past work only, no live links):
  StudyBuddy, EasyHire car hire.
- No "open to placement 2025/26" anywhere.

## Out of scope
- Building the personal website (separate repo, separate brief).
- Moving domains in Amplify (Dean does this). The personal site must allow
  framing by https://os.deancimatu.com (no X-Frame-Options: DENY; any
  Content-Security-Policy frame-ancestors must include that origin).

## Open questions for Dean
- Which games, if any, to add in Phase 5.
- Whether mobile keeps every feature or a lighter set.
