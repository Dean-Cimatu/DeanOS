export const FILE_CONTENTS: Record<string, string> = {
  'resume.txt': `Dean Cimatu
London  |  deancimatu@gmail.com  |  linkedin.com/in/dean-cimatu  |  github.com/Dean-Cimatu
────────────────────────────────────────────────────────────────

Final-year Computer Science student who ships constantly. I build
software with large language model integrations, run my own
self-hosted infrastructure, and take projects from requirements
through to deployment with real users.

Education
─────────
BSc (Hons) Computer Science, Middlesex University London
                                       Jan 2025 to Jun 2027 (expected)
  Modules: Full Stack Development, Software Development and
  Management, Business Intelligence, Systems Architecture,
  Object-Oriented Programming, Web Applications and Databases,
  Operating Systems and Networks

Experience
──────────
Student Developer, Middlesex University Students' Union
                                                 Aug 2026 to present
  • Replacing the Union's paper student feedback process with a
    digital tool built on Microsoft Forms and SharePoint Lists
  • Shipped a v0.1 pilot questionnaire; now analysing the responses
    and reviewing how the full tool should scale
  • Learning Power Automate to automate its workflows

Digital Learning Project Intern, CAPE, Middlesex University
                                              Jun 2026 to Aug 2026
  • Designed an eight-module self-paced staff course on building
    clear, accessible MyLearning pages, plus an audit tool to score
    existing pages

Projects
────────
StudyBuddy         AI study platform: Claude turns assignment briefs
                   into task lists (React, TypeScript, Express,
                   MongoDB). Offline now
MCPanel            Discord bot and web panel for four game servers on
                   a Raspberry Pi 5 and a PC, monitored with
                   Prometheus and Grafana
EasyHire           Car hire platform with Stripe payments, Google
                   sign-in and a Claude support chatbot (C#). Offline now
DeanOS             This desktop, in the browser (React, TypeScript)
DesignPatternCLI   Six Gang of Four design patterns as a Java CLI

Leadership
──────────
Founder and President, MDX Computer Science Academic Society
                                                 Sep 2025 to present
  • Built a society of around 30 students from scratch; runs
    workshops, open forums and events
Course Ambassador, Middlesex University
Member, Formula Student AI Team, Middlesex University
                                                 Jul 2025 to present
  • Logistics and team management for the autonomous racing team

Skills
──────
Languages       Python · Java · JavaScript · C# · SQL · C
Frameworks      Node.js · Express · React · Phaser 3
AI              Claude API · LLM integration · prompt design
Infrastructure  Linux · Docker · Git · AWS (Amplify, Route 53) ·
                Prometheus · Grafana · Tailscale · Microsoft 365`,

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
stay motivated, from revision to deadlines. It started as a Middlesex
hackathon project and was rebuilt from the ground up as StudyBuddy v2.

## Overview

Tell StudyBuddy what you need to prepare for and it builds a
personalised task list for you. Say something like:

> "I have a test on data structures next week"

…and it generates 10–15 focused study tasks, each tagged with
a perceived difficulty and an XP reward. Complete tasks, earn XP,
and compete with others on the leaderboard.

## Tech Stack

- **Frontend**: React + TypeScript
- **Backend**: Express + MongoDB
- **AI**: Claude API
- **Auth**: JWT with bcrypt and httpOnly cookies
- **Tests**: Vitest and Supertest
- **Deploy**: Docker and GitHub Actions to Render

## Features

- **AI task generation**: describe a topic or deadline and get a
  study plan of 10 to 15 tasks
- **XP**: each task has a difficulty score; finish it to earn XP and
  climb levels
- **Leaderboard**: top users by XP
- **Video digest**: upload a lecture or tutorial and get notes from it
- **Calendar**: tasks laid out across days and times
- **History**: every finished task, with the XP it earned
- **Support**: notices stressed messages and replies with support and
  Middlesex wellbeing links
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
