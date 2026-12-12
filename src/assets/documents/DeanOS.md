# DeanOS

A Linux-style desktop that runs in the browser. Boot it, pick a user and
look around: Guest gets a plain default desktop, Dean gets his riced
Gruvbox setup.

## Tech stack

- **React 18** and TypeScript
- **Zustand** for state, **Framer Motion** for animation
- **Vite** to build, deployed on AWS Amplify

## What's in it

- **Boot and login**: a boot sequence, then a choice of two users
- **Windows**: drag, resize, snap, minimise and maximise
- **Bar and tray**: launcher, open windows, clock and calendar, battery,
  wifi, volume and notifications
- **Terminal**: everyday commands plus `neofetch`, `pipes` and `cmatrix`
- **Apps**: Files, Settings, Browser, Music, Photos, Calculator, Weather,
  a code runner and games
- **Keyboard shortcuts** for most things (open the Keyboard shortcuts app)

## Architecture

Each app runs inside a `Window` component managed by `windowStore`.
State is split across Zustand stores: `systemStore`, `windowStore`
and `settingsStore`. Every app is listed once in `appRegistry.ts`.
