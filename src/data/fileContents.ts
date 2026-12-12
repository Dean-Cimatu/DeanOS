export const FILE_CONTENTS: Record<string, string> = {
  'resume.txt': `Dean Cimatu
Computer Science student, Middlesex University London
deancimatu@gmail.com  |  github.com/Dean-Cimatu  |  linkedin.com/in/dean-cimatu  |  deancimatu.com
────────────────────────────────────────────────────────────────

Education
─────────
BSc Computer Science, Middlesex University London    Graduating June 2027

Leadership
──────────
Founder and President, MDX CS Academic Society
Course Ambassador
Formula Student AI: logistics and management

Projects
────────
DeanOS             A Linux-style desktop in the browser (React, TypeScript)
StudyBuddy         AI study planner with XP and a leaderboard (offline now)
EasyHire           Car hire booking site (offline now)
DesignPatternCLI   Six Gang of Four design patterns as a Java CLI

Skills
──────
Languages    TypeScript · JavaScript · HTML · CSS · Python
Frameworks   React · Tailwind CSS · Node.js · Vite · Framer Motion
State        Zustand · Redux · Context API
Tools        Git · GitHub · Vite · VS Code · Figma · AWS Amplify
Other        REST APIs · Responsive Design · Component Architecture`,

  'DeanOS.md': `# DeanOS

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
- **Terminal**: everyday commands plus \`neofetch\`, \`pipes\` and \`cmatrix\`
- **Apps**: Files, Settings, Browser, Music, Photos, Calculator, Weather,
  a code runner and games
- **Keyboard shortcuts** for most things (open the Keyboard shortcuts app)

## Architecture

Each app runs inside a \`Window\` component managed by \`windowStore\`.
State is split across Zustand stores: \`systemStore\`, \`windowStore\`
and \`settingsStore\`. Every app is listed once in \`appRegistry.ts\`.`,

  'StudyBuddy.md': `# StudyBuddy

A study companion web app that uses AI to help you plan, track and
stay motivated, from revision to deadlines.

## Overview

Tell StudyBuddy what you need to prepare for and it builds a
personalised task list for you. Say something like:

> "I have a test on data structures next week"

…and it generates 10–15 focused study tasks, each tagged with
a perceived difficulty and an XP reward. Complete tasks, earn XP,
and compete with others on the leaderboard.

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB
- **AI**: Claude API (Anthropic) + OpenAI GPT API
- **Auth**: JWT + bcrypt

## Features

- **AI task generation**: describe a topic or deadline and get a
  study plan of 10 to 15 tasks
- **XP**: each task has a difficulty score; finish it to earn XP and
  climb levels
- **Leaderboard**: top users by XP
- **Video digest**: upload a lecture or tutorial and get notes from it
- **Calendar**: tasks laid out across days and times
- **History**: every finished task, with the XP it earned
- **Wellbeing hub**: links for mental health, focus and study help

## Status

A past project. It's no longer online.`,

  'coming_soon.txt': `coming soon`,

  'DesignPatternCLI.md': `# DesignPatternCLI

A Java CLI application demonstrating 6 Gang of Four design patterns
as runnable examples you try from the terminal.

## Overview

Run the program, pick a pattern from the menu and watch a working Java
version run, with console output explaining each step.

\`\`\`bash
mvn compile exec:java
\`\`\`

## Tech Stack

- **Language**: Java
- **Build**: Maven

## Patterns Covered

**Creational**
- Singleton: one shared config instance
- Factory Method: a shape factory that picks the type at runtime

**Structural**
- Decorator: layering behaviour at runtime, such as logging wrappers
- Adapter: making a legacy interface fit a new one

**Behavioural**
- Observer: an event and listener system
- Strategy: swappable sorting algorithms

## Status

Complete. All 6 patterns implemented and runnable.`,
}
