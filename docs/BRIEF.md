# DeanOS brief

## What DeanOS is
DeanOS is a fun, explorable desktop in the browser, presented as a Linux
distro. It is a playground, not a portfolio. People boot it, pick a user,
poke around, play games and find easter eggs.

It has two profiles, chosen on a user-select screen after boot:
- **Guest**: an unriced, default-looking desktop. Generic, light and
  friendly, so any visitor feels at home straight away: one plain panel
  along the bottom, GNOME-style windows and app tiles.
- **Dean**: Dean's own riced setup. A tiling-window-manager look
  (Hyprland/i3 style) in the Gruvbox palette, with Dean's photos as
  wallpapers. Password-protected; the hint appears after a wrong attempt.

Fun comes from what DeanOS does (features, easter eggs, games), not from
colour. Personal touches come from Dean's real photos.

Dean's real personal website is a separate project at https://deancimatu.com.
DeanOS shows it inside its Browser app. DeanOS itself moves to
https://os.deancimatu.com.

## Decisions already made
- Same overall flow as today: boot sequence, user select, desktop, start
  menu (or launcher), windows, bar/tray, apps.
- The boot sequence always plays in full. It is part of the experience.
- The login screen is a user-select screen: Guest (no password) and Dean
  (password). No hand-holding: no descriptions under the users, and the
  password hint only appears after a wrong attempt.
- Both profiles run the same apps. A profile restyles the whole system:
  shell, bar, notifications and every app, cohesively. No app may keep a
  look of its own.
- Barebones first: a solid, cohesive foundation before new features.
- The built-in portfolio pages are gone; the Browser app loads the live
  personal site (done in Phase 3).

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
- Styling is almost entirely inline `style={{}}` objects reading
  `var(--token)` values. There is no Tailwind, despite what older notes say.
- Hover effects use the hv-* classes in interactive.css; never mutate
  styles in onMouseEnter/onMouseLeave.
- DeanOS is desktop only. Phones (narrow and touch-first, checked once at
  load) are sent to deancimatu.com; while DeanOS still lives there, they
  see a short note instead (PhoneNotice.tsx).
- src/data/appRegistry.ts is the source of truth for desktop apps.
- windowStore is not persisted; windows reset on reload.
- Terminal commands live in one switch statement in Terminal.tsx.
- Fake boot (POST) lines are in Boot.tsx; the one welcome notification is in
  a useEffect in Desktop.tsx.
- Facts in text files live once, in data/fileContents.ts; the terminal's
  `cat` and the File viewer both read it.
- Deployed on AWS Amplify. SPA rewrites are in amplify.yml and
  public/_redirects. amplify.yml sets Cache-Control: no-cache on every file,
  including hashed assets.
- `npm run lint` reports 0 errors and 7 warnings (run-once effects); the
  main JS chunk is about 140 KB, with apps lazy-loaded.

## Design system
One token file (CSS custom properties) is the single source of truth. Every
colour, font, size, radius, shadow and duration comes from it. Each profile
is a set of token values selected by `data-theme` (`guest` or `dean`), and
every component is built from one shared component kit so a profile change
restyles everything consistently.

Status colours keep one job each in both profiles: red for errors and
destructive actions, yellow for warnings, green for success, and the
accent for focus, selection and the active window.

### Guest: GNOME style (light, unriced)
Values from GNOME's libadwaita stylesheet (light):
| Token    | Value                  | Use                          |
|----------|------------------------|------------------------------|
| bg       | #FAFAFB                | Window background            |
| surface  | #FFFFFF                | Views, cards, popovers       |
| raised   | #EBEBED                | Sidebar, hover               |
| text     | rgb(0 0 6 / 80%)       | Primary text                 |
| accent   | #3584E4                | Focus, selection, active     |
| red      | #E01B24                | Destructive, errors          |
| yellow   | #E5A50A                | Warnings                     |
| green    | #2EC27E                | Success                      |
Shape: generous rounding, soft shadows, header bars with the title in
the middle and window controls on the right. One light panel along the
bottom (Apps menu, pinned and running apps, status and clock); no top
bar, which read as riced. Desktop icons are the shaded app tiles.

### Dean: riced tiling desktop in Gruvbox (dark)
Values from the official Gruvbox palette (morhetz/gruvbox):
| Token    | Value    | Gruvbox name      |
|----------|----------|-------------------|
| bg       | #1D2021  | dark0_hard        |
| surface  | #282828  | dark0             |
| raised   | #3C3836  | dark1             |
| border   | #504945  | dark2             |
| text     | #EBDBB2  | light1            |
| muted    | #A89984  | light4            |
| accent   | #8EC07C  | bright_aqua (Dean asked for green, 2026-12-12) |
| red      | #FB4934  | bright_red        |
| yellow   | #FE8019  | bright_orange     |
| green    | #B8BB26  | bright_green      |
| blue     | #83A598  | bright_blue       |
| aqua     | #8EC07C  | bright_aqua       |
| purple   | #D3869B  | bright_purple     |
Shape: a thin top bar (Tux launcher, open windows, focused window title,
tray modules in their own Gruvbox colours, clock), gaps between windows,
crisp 2px accent border on the focused window, small radii,
monospace-forward details. Icons are Nerd Font glyphs (see Shared). Wallpapers are Dean's own
photos (location data stripped before they go in the repo).

### Shared
- Fonts: Atkinson Hyperlegible Next for UI text, JetBrains Mono for the
  terminal, code and riced details. Pixelify Sans is retired.
- Icons: Guest uses rounded line drawings and shaded app tiles
  (os/Icon.tsx). Dean uses glyphs from Symbols Nerd Font, the icon font
  real rices use, in each app's Gruvbox colour; desktop icons are bare
  glyphs with mono labels. The font is self-hosted and cut down to the
  glyphs in os/nerdGlyphs.ts (src/assets/fonts/README.md says how to add
  one). Dean picked these from mockups on 2026-12-12 after finding the
  line icons and tiles "AI-esque".
- Motion answers a user action. The boot is the one scripted moment.
  Honour prefers-reduced-motion.
- Sentence case everywhere. Each piece of text earns its place.
- The boot screen is shared (it runs before a user is picked) and keeps
  its own terminal look.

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

### Phase 5: profiles and cohesion (the barebones)
- User-select screen after boot: Guest and Dean (password plus hint).
  The chosen profile sets `data-theme` and is remembered per session.
- A shared component kit: window chrome, bar/panel, button, list row,
  popover, notification, text field, tabs, menu. The shell, tray,
  notifications and every app are rebuilt on it, so each profile looks
  like one system.
- Guest profile: plain default look (bottom panel, GNOME windows, tiles).
  Dean profile: riced Gruvbox look (waybar, tiling gaps, bare glyph
  desktop icons with mono labels).
- The logged-in user shows everywhere it appears (prompt, whoami, start
  menu, Files, welcome toast): `guest` or `dean`.
- Wallpapers are smooth gradients from the profile's --wall-* tokens
  until Dean's photos arrive (no more dithered pixel art).
- Lock screen styling: give each profile's lock screen its own character
  (Guest: calm, big clock over a blurred wallpaper; Dean: riced, e.g. a
  hyprlock/swaylock-style layout in Gruvbox with mono type). Do this
  after the apps are restyled.
- Dean's photos as selectable wallpapers (and in the Photos app, with
  "Set as wallpaper"). Location data stripped, sizes optimised.
- Retire the Synthwave, Arcade and Calm themes and the accent picker.
- Dean's notes (2026-12-07), to do in this phase:
  - Dean's profile is too plain in colour. Bring in more of the Gruvbox
    accents (bar modules, window icons, focus states, terminal, app
    highlights) so it feels like a lived-in rice, without going neon.
  - The login page is dull. Make it change with the user: picking Guest
    shows a light, friendly greeter; picking Dean switches to a riced
    Gruvbox greeter (mono type, his wallpaper), so the two feel distinct.
  - Minimising is a little too slow. Speed up the genie animation.
  - Dean dislikes the resulting black-and-gold look (near-black Gruvbox
    with the yellow accent everywhere). The yellow accent was our choice,
    not his. Show him a few accent options (for example Gruvbox aqua or
    blue, or less accent overall) with screenshots, and let him pick
    before changing it.
    Done: he asked for green on 2026-12-12. bright_green (#B8BB26)
    still read yellow, so the accent is bright_aqua (#8EC07C).
- Layout follow-ups, if the look still feels templated after the glyphs:
  a rofi-style launcher instead of the two-column start menu (also in
  Phase 7), and fewer uniform rounded cards. Ask Dean first.
Done when: every screen is screenshotted in both profiles at 1440x900
(mobile is gone), nothing looks out of place in either, and every
interactive element is reachable by Tab.

### Phase 6: content and checks
Update anything that states facts: Terminal commands (projects, skills,
contact, neofetch), desktop .md files, resume.txt, fileContents.ts.
Rewrite copy plainly, then review it with the unslop or slop-stopper skill.
- First login fires too many notifications at once. Cut it to one quiet
  welcome at most; anything else waits or goes to the notification list
  without a toast.
- Remove outdated notifications: "CV is live" (the page is gone) and
  "Car Hire System ... is live" (the site is offline). Check every other
  notification against the facts below.
Run an accessibility pass (ui-ux-behaves:review or design:accessibility-review).
Done when: every fact below is reflected, and the review findings are fixed
or listed for Dean.

### Browser: making it feel like real browsing
Most sites refuse to be framed (X-Frame-Options / frame-ancestors), and a
page cannot override that; only a server-side proxy or remote browser can,
which is out of scope (cost, security, terms of service). So:
1. Startpage: the Browser's home is a riced startpage (clock, search,
   links), styled per profile.
2. Default card: only hosts known to allow framing load in the window;
   every other site gets a clear "open in new tab" card (with "Try
   showing it here" for the curious), so visitors never see the
   browser's own error page.
3. Done 2026-12-12. Reader views: the Browser draws real content itself for sites with
   open APIs (CORS checked 2026-12-07): Wikipedia (search and articles),
   Hacker News, and Dean's GitHub (60 requests/hour per visitor). The
   address bar shows the real URL; a small "Reader view" label keeps it
   honest.
4. Snapshots: full-page screenshots of key blocked pages (LinkedIn,
   GitHub profile) stored in the repo, shown as a scrollable preview;
   clicking opens the real page in a new tab. One command refreshes them.
Never fake a login page or form: on a real domain that looks like
phishing.

### Phase 7: fun features (one at a time, after the barebones)
Done: a rofi-style launcher and workspaces on Dean's profile, and a
pretend pacman with snake and cowsay (2026-12-12).
Ideas, each shipped on its own: neofetch with a
DeanOS logo, a dotfiles window, a tiling-mode toggle, achievements, the
Konami code, gamepad support, a startup chime, playful notifications,
small games.

## Facts that must be correct
- Dean Cimatu, final-year BSc Computer Science, Middlesex University London,
  graduating June 2027.
- Founder and President of the MDX CS Academic Society (since Sep 2025);
  Course Ambassador.
- Formula Student AI: logistics and management role (since Jul 2025).
- Student Developer, Middlesex University Students' Union (Aug 2026 to
  present); Digital Learning Project Intern, CAPE (Jun to Aug 2026).
- Source for experience, projects and skills: Dean's CV
  (~/Downloads/Dean_CV.pdf, Nov 2026). Nothing else: the freelance and
  intern jobs that used to be in resume.txt were never real.
- Links: deancimatu.com, github.com/Dean-Cimatu, linkedin.com/in/dean-cimatu.
- Email: deancimatu@gmail.com. No other address exists (no dean@ or hello@
  on deancimatu.com).
- Offline projects (mention as past work only, no live links):
  StudyBuddy, EasyHire car hire. The car hire site
  (carhire.deancimatu.com) is down for good because hosting cost too
  much; nothing may say it is live or link to it.
- No "open to placement 2025/26" anywhere.

## Out of scope
- Building the personal website (separate repo, separate brief).
- Moving domains in Amplify (Dean does this). The personal site must allow
  framing by https://os.deancimatu.com (no X-Frame-Options: DENY; any
  Content-Security-Policy frame-ancestors must include that origin).

## Decided in Phase 5 planning
- Icons: first one line-icon set for both profiles; replaced on Dean's
  profile by Nerd Font glyphs on 2026-12-12 (see Shared).
- Wallpapers: Dean drops photos into `src/assets/wallpapers`; they appear
  in Settings automatically. `npm run wallpapers` strips location data,
  fixes rotation and resizes them before committing (the repo is public),
  and `npm run lint` fails if a photo still has metadata.
- Mobile: removed. Phones go to the personal site.
