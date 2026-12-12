import { useState, useRef, useEffect, useCallback } from 'react'
import { APP_REGISTRY, findApp } from '../data/appRegistry'
import { openApp } from '../lib/launch'
import { ProgramCanvas, type Program } from './terminal/ProgramCanvas'
import { matrix } from './terminal/programs/matrix'
import { pipes } from './terminal/programs/pipes'
import { snake } from './terminal/programs/snake'
import {
  pacman, cowsay, progressLine, commandInstalled, installedCommands, installedCount, PACKAGES, type Step,
} from './terminal/packages'
import { currentUserName } from '../hooks/useProfile'
import { FILE_CONTENTS } from '../data/fileContents'

// ── Types ──────────────────────────────────────────────────────────────────

type Seg = { text: string; color?: string }
type Line = Seg[]

// ── Segment helpers ────────────────────────────────────────────────────────

const s = (text: string, color?: string): Seg => ({ text, color })
const plain = (text: string): Line => [s(text)]
const col = (text: string, c: string): Line => [s(text, c)]
const err = (text: string): Line => [s(text, RED)]
const dim = (text: string): Line => [s(text, DIM)]
const EMPTY: Line = [s('')]

// Terminal colours are their own tokens, so a profile can give its
// terminal a full ANSI-style palette without changing status colours
const CYAN   = 'var(--term-cyan)'
const GREEN  = 'var(--term-green)'
const WHITE  = 'var(--color-text)'
const DIM    = 'var(--color-muted)'
const RED    = 'var(--term-red)'
const YELLOW = 'var(--term-yellow)'

// ── Virtual filesystem ─────────────────────────────────────────────────────

type Dir = '/home' | '/home/projects' | '/home/about'

const FS: Record<Dir, string[]> = {
  '/home':          ['about/', 'projects/', 'DeanOS.md', 'resume.txt'],
  '/home/projects': ['StudyBuddy/', 'MCPanel/', 'EasyHire/', 'DeanOS/', 'DesignPatternCLI/'],
  '/home/about':    ['bio.txt', 'skills.txt'],
}

const dirAlias = (d: string) => d === '/home' ? '~' : d.replace('/home', '~')

// ── Static content ─────────────────────────────────────────────────────────

const WELCOME: Line[] = [
  [s('DeanOS Terminal', CYAN), s(' v2.1.0')],
  plain("Type 'help' for available commands."),
  EMPTY,
]

const GRASS = 'var(--grass-top)'
const DIRT  = 'var(--dirt)'

const neofetchLines = (): Line[] => [
  // Grass — solid top row
  [s('  ███████████████████████', GRASS)],
  // Grass — texture row (▓ spots for patchy variation)
  [s('  ██▓████▓███▓████▓██▓███', GRASS)],
  // Grass — drooping uneven bottom edge
  [s('  ▀██▀▀ ▀▀▀██▀ ▀▀ ▀ ▀██▀', GRASS)],
  // Dirt body
  [s('  ▒░▒░▒░░▒░▒▒░░▒░▒░▒▒░░▒░', DIRT)],
  [s('  ░▒░ ▒░▒ ░', DIRT), s('DeanOS', WHITE), s('▒ ░▒░ ▒░', DIRT)],
  [s('  ░▒▒░░▒░▒░▒░▒▒░░▒░░▒▒░▒░', DIRT)],
  // Dirt base (replaced stone)
  [s('  ▒▒░░▒░▒▒░░▒░▒░▒░▒▒░░▒░▒', DIRT)],
  EMPTY,
  // System info
  [s('  '), s(currentUserName(), GREEN), s('@', WHITE), s('deanos', GREEN)],
  [s('  ─────────────────────────', DIM)],
  [s('  OS:     ', CYAN), s('DeanOS Linux x86_64')],
  [s('  Kernel: ', CYAN), s('6.1.0-deanos')],
  [s('  Pkgs:   ', CYAN), s(`${installedCount()} (pacman)`)],
  [s('  CPU:    ', CYAN), s('DCPU @ 4.20 GHz (8C/16T)')],
  [s('  RAM:    ', CYAN), s('16384 MB DDR5-6000')],
  [s('  Shell:  ', CYAN), s('deanos-terminal')],
  [s('  WM:     ', CYAN), s('dean-compositor')],
  [s('  Uptime: ', CYAN), s('2h 14m')],
  ...(currentUserName() === 'dean'
    ? [[s('  Theme:  ', CYAN), s('Gruvbox Dark')], [s('  Icons:  ', CYAN), s('Nerd Fonts')]]
    : [[s('  Theme:  ', CYAN), s('Adwaita')], [s('  Icons:  ', CYAN), s('Adwaita')]]),
  EMPTY,
]

const PROJECTS_LINES: Line[] = [
  col('Projects', CYAN),
  col('─────────────────────────────────────────────────────', DIM),
  EMPTY,
  [s('StudyBuddy        ', GREEN), s('AI study platform: Claude turns briefs into task lists'), s(' (offline now)', DIM)],
  [s('MCPanel           ', GREEN), s('Discord bot and panel for four self-hosted game servers')],
  [s('EasyHire          ', GREEN), s('Car hire platform with Stripe, Google sign-in, Claude chat'), s(' (offline now)', DIM)],
  [s('DeanOS            ', GREEN), s('This desktop, in the browser (React, TypeScript)')],
  [s('DesignPatternCLI  ', GREEN), s('Six Gang of Four design patterns as a Java CLI')],
  EMPTY,
  [s('  Run ', DIM), s('open browser', CYAN), s(' for deancimatu.com', DIM)],
  EMPTY,
]

const SKILLS_LINES: Line[] = [
  col('Technical Skills', CYAN),
  col('─────────────────────────────────', DIM),
  EMPTY,
  [s('Languages       ', YELLOW), s('Python  Java  JavaScript  C#  SQL  C')],
  [s('Frameworks      ', YELLOW), s('Node.js  Express  React  Phaser 3')],
  [s('AI              ', YELLOW), s('Claude API  LLM integration  Prompt design')],
  [s('Infrastructure  ', YELLOW), s('Linux  Docker  Git  AWS (Amplify, Route 53)')],
  [s('                '), s('Prometheus  Grafana  Tailscale  Microsoft 365')],
  EMPTY,
]

const CONTACT_LINES: Line[] = [
  col('Contact', CYAN),
  col('─────────────────────────────────', DIM),
  EMPTY,
  [s('GitHub    ', YELLOW), s('github.com/Dean-Cimatu',     CYAN)],
  [s('Email     ', YELLOW), s('deancimatu@gmail.com',       CYAN)],
  [s('Website   ', YELLOW), s('deancimatu.com',             CYAN)],
  [s('LinkedIn  ', YELLOW), s('linkedin.com/in/dean-cimatu', CYAN)],
  EMPTY,
]

const BIO_LINES: Line[] = [
  plain("I'm Dean Cimatu, a final-year Computer Science student at Middlesex"),
  plain('University London, graduating in June 2027.'),
  EMPTY,
  plain("I'm a Student Developer at the Students' Union, turning its paper"),
  plain('feedback process into a digital tool. Before that I interned at CAPE,'),
  plain('designing a staff course on accessible MyLearning pages.'),
  EMPTY,
  plain('I founded and run the MDX CS Academic Society, I am a Course'),
  plain('Ambassador, and I handle logistics and team management on the'),
  plain('Formula Student AI team.'),
  EMPTY,
  plain('DeanOS is my playground. Poke around.'),
  EMPTY,
]

// resume.txt and DeanOS.md read from the same text the File viewer shows,
// so the facts live in one place (data/fileContents.ts)
const fileLines = (name: string): Line[] => [...FILE_CONTENTS[name].split('\n').map(plain), EMPTY]

const COFFEE_LINES: Line[] = [
  col('      )  (         ', YELLOW),
  col('     (   ) )       ', YELLOW),
  col('      ) ( (        ', YELLOW),
  col('    _______)_      ', YELLOW),
  col('   |       |]      ', YELLOW),
  col('   \\       /       ', YELLOW),
  col("    `-----'        ", YELLOW),
  EMPTY,
  plain('  Coffee compiled. No errors.'),
  EMPTY,
]

const PS_LINES: Line[] = [
  [s('USER       PID  %CPU  %MEM  COMMAND', DIM)],
  plain('dean         1   0.0   0.1  /sbin/init'),
  plain('dean       142   0.2   1.4  window-compositor'),
  plain('dean       201   0.1   0.8  portfolio-daemon'),
  plain('dean       338   0.0   0.4  creativity-engine'),
  plain('dean      1042   0.4   2.1  browser-renderer'),
  plain('dean      2047   0.0   0.1  deanos-terminal'),
  EMPTY,
]

// ── Command list ───────────────────────────────────────────────────────────

const BASE_CMDS = [
  'help','clear','whoami','date','pwd','ls','cd','echo',
  'neofetch','history','cat','open','projects','skills','contact',
  'uname','uptime','ps','sudo','pacman','man','coffee',
]

/** Built-in commands plus whatever installed packages add (pacman -S) */
const allCmds = () => [...BASE_CMDS, ...installedCommands()]

function getCmdDesc(cmd: string): string {
  const m: Record<string, string> = {
    help:     'show available commands',
    clear:    'clear the terminal',
    whoami:   'current user',
    date:     'current date and time',
    pwd:      'print working directory',
    ls:       'list directory contents',
    cd:       'change directory',
    echo:     'echo arguments to output',
    cat:      'read a file',
    open:     'open any app, e.g. open music  (open on its own lists them)',
    neofetch: 'system information',
    projects: 'list projects',
    skills:   'list technical skills',
    contact:  'contact information',
    uname:    'print system information',
    uptime:   'system uptime',
    ps:       'list processes  (try: ps aux)',
    sudo:     'superuser command',
    man:      'show command manual',
    history:  'command history',
    pacman:   'package manager  (try: sudo pacman -S snake)',
    cmatrix:  'digital rain  (any key stops it)',
    pipes:    'growing pipes, like pipes.sh  (any key stops it)',
    snake:    'play snake  (arrow keys or hjkl, q quits)',
    cowsay:   'a cow says something, e.g. cowsay hello',
    coffee:   'make coffee',
  }
  return m[cmd] ?? ''
}

// ── Command processor ──────────────────────────────────────────────────────

function processCmd(
  cmd: string,
  args: string[],
  dir: Dir,
  historyList: string[],
): { output: Line[]; newDir?: Dir; action?: string; script?: Step[] } {
  // Commands that come from packages only work once they're installed
  if (PACKAGES.some(p => p.commands.includes(cmd)) && !commandInstalled(cmd)) return { output: notFound(cmd) }

  switch (cmd) {
    case 'help':
      return { output: [
        col('Available commands:', CYAN),
        EMPTY,
        ...allCmds().map(c => [s(`  ${c.padEnd(10)}`, CYAN), s(getCmdDesc(c))]),
        EMPTY,
      ]}

    case 'whoami':
      return { output: [plain(currentUserName())] }

    case 'date':
      return { output: [plain(new Date().toString())] }

    case 'pwd':
      return { output: [plain(dir)] }

    case 'ls': {
      const files = FS[dir] ?? []
      if (!files.length) return { output: [dim('(empty)')] }
      return { output: files.map(f => [s(f, f.endsWith('/') ? CYAN : WHITE)]) }
    }

    case 'cd': {
      const target = args[0]
      if (!target || target === '~' || target === '/home') return { output: [], newDir: '/home' }
      const raw = target.startsWith('/') ? target : `${dir}/${target}`
      const norm = raw.replace(/\/+/g, '/').replace(/\/$/, '') as Dir
      if (FS[norm]) return { output: [], newDir: norm }
      return { output: [err(`cd: ${target}: No such file or directory`)] }
    }

    case 'echo':
      return { output: args.length ? [plain(args.join(' '))] : [EMPTY] }

    case 'cat': {
      if (!args[0]) return { output: [err('cat: missing operand')] }
      const f = args[0]
      if (f === 'resume.txt' || f === 'DeanOS.md') return { output: fileLines(f) }
      if (f === 'bio.txt')    return { output: BIO_LINES }
      if (f === 'skills.txt') return { output: SKILLS_LINES }
      return { output: [err(`cat: ${f}: No such file or directory`)] }
    }

    case 'neofetch':
      return { output: neofetchLines() }

    case 'projects':
      return { output: PROJECTS_LINES }

    case 'skills':
      return { output: SKILLS_LINES }

    case 'contact':
      return { output: CONTACT_LINES }

    case 'uname':
      return { output: [plain('DeanOS Linux deanos 6.1.0-deanos #1 SMP x86_64 GNU/Linux')] }

    case 'uptime':
      return { output: [plain('up 2 hours, 14 minutes,  1 user,  load average: 0.42, 0.31, 0.28')] }

    case 'ps':
      return args[0] === 'aux'
        ? { output: PS_LINES }
        : { output: [err('usage: ps aux')] }

    case 'sudo':
      if (args[0] === 'pacman') return { output: [], script: pacman(args.slice(1), true) }
      return { output: [
        col(`${currentUserName()} is not in the sudoers file.`, RED),
        col('This incident will be reported.', DIM),
      ]}

    case 'man': {
      const c = args[0]
      if (!c) return { output: [err('What manual page do you want?')] }
      if (!allCmds().includes(c)) return { output: [err(`No manual entry for ${c}`)] }
      return { output: [
        [s('NAME', YELLOW)],
        [s(`  ${c}`, CYAN), s(` - ${getCmdDesc(c)}`)],
        EMPTY,
        [s('SYNOPSIS', YELLOW)],
        [s(`  ${c}`, CYAN), s(' [arguments]')],
        EMPTY,
        [s('DESCRIPTION', YELLOW)],
        plain(`  Type '${c}' to execute. See 'help' for all commands.`),
        EMPTY,
      ]}
    }

    case 'history':
      return { output: historyList.length
        ? historyList.map((h, i) => [s(`  ${String(i + 1).padStart(3)}  `, DIM), s(h)])
        : [dim('  (no history)')] }

    case 'pipes':
    case 'pipes.sh':
      return { output: [dim('Press any key to stop.')], action: 'program:pipes' }

    case 'cmatrix':
    case 'matrix':
      return { output: [col('Wake up, Neo...', GREEN), dim('Press any key to stop.')], action: 'program:matrix' }

    case 'pacman':
      return { output: [], script: pacman(args, false) }

    case 'snake':
      return { output: [], action: 'program:snake' }

    case 'cowsay':
      return { output: cowsay(args.join(' ')).map(plain) }

    case 'coffee':
      return { output: COFFEE_LINES }

    case 'open':
      return { output: [], action: `open:${args.join(' ')}` }

    case 'clear':
      return { output: [], action: 'clear' }

    default:
      return { output: notFound(cmd) }
  }
}

/**
 * "command not found". For a command a package provides, also say which
 * package, the way Arch's command-not-found hook (pkgfile) does.
 */
function notFound(cmd: string): Line[] {
  const pkg = PACKAGES.find(p => p.commands.includes(cmd))
  if (!pkg) return [err(`${cmd}: command not found`), [s("Type 'help' for available commands.", DIM)]]
  return [
    plain(`${cmd} may be found in the following packages:`),
    [s(`  ${pkg.repo}/${pkg.name} ${pkg.version}`, CYAN), s(`    /usr/bin/${cmd}`, DIM)],
    [s(`Install it with: sudo pacman -S ${pkg.name}`, DIM)],
  ]
}

/** One line of pacman output, coloured the way pacman colours it */
function stepLine(text: string): Line {
  for (const [prefix, c] of [['error:', RED], ['warning:', YELLOW], ['::', CYAN], ['==>', GREEN]] as const) {
    if (text.startsWith(prefix)) return [s(prefix, c), s(text.slice(prefix.length))]
  }
  return plain(text)
}

// Full-screen programs the terminal can run. Games read keys; the
// screensavers stop on any key.
const PROGRAMS: Record<string, { program: Program; interactive?: boolean; label?: string }> = {
  matrix: { program: matrix },
  pipes: { program: pipes },
  snake: { program: snake, interactive: true, label: 'Snake. Arrow keys or h, j, k, l move, p pauses, q quits.' },
}

// ── Tab completion ─────────────────────────────────────────────────────────

function tabComplete(input: string, dir: Dir): string {
  const parts = input.split(' ')
  if (parts.length === 1) {
    const prefix = parts[0]
    const matches = allCmds().filter(c => c.startsWith(prefix))
    return matches.length === 1 ? matches[0] : input
  }
  const cmd = parts[0]
  const argPrefix = parts[parts.length - 1]
  let candidates: string[] = []
  if (cmd === 'cd')          candidates = (FS[dir] ?? []).filter(f => f.endsWith('/'))
  else if (cmd === 'cat')    candidates = (FS[dir] ?? []).filter(f => !f.endsWith('/'))
  else if (cmd === 'man')    candidates = allCmds()
  else if (cmd === 'open')   candidates = ['browser', 'terminal']
  const match = candidates.find(c => c.startsWith(argPrefix))
  if (match) return [...parts.slice(0, -1), match.replace('/', '')].join(' ')
  return input
}

// ── Prompt ─────────────────────────────────────────────────────────────────

function promptSegs(dir: string): Line {
  return [
    s(currentUserName(), GREEN), s('@deanos', GREEN), s(':', WHITE),
    s(dirAlias(dir), CYAN), s('$ ', WHITE),
  ]
}

function promptLine(dir: string, cmd: string): Line {
  return [...promptSegs(dir), s(cmd)]
}

// ── Component ──────────────────────────────────────────────────────────────

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [input, setInput] = useState('')
  const [dir, setDir] = useState<Dir>('/home')
  const [historyList, setHistoryList] = useState<string[]>([])
  const [, setHistIdx] = useState(-1)
  // A full-screen program (matrix, pipes, snake) running over the terminal
  const [program, setProgram] = useState<(typeof PROGRAMS)[string] | null>(null)
  const stopProgram = useCallback(() => { setProgram(null); inputRef.current?.focus() }, [])
  // pacman's output plays out over time; the prompt is gone until it ends
  const [busy, setBusy] = useState(false)
  // A [Y/n] question waiting for an answer, and the steps that follow it
  const [pending, setPending] = useState<{ question: string; rest: Step[] } | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines, program])

  const appendLines = useCallback((newLines: Line[]) => {
    setLines(prev => [...prev, ...newLines])
  }, [])

  /** Play pacman's steps one after another, with progress bars filling up */
  const play = useCallback((steps: Step[]) => {
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
    setBusy(true)
    const next = (i: number) => {
      const step = steps[i]
      if (!step) { setBusy(false); return }
      if ('line' in step) {
        appendLines([stepLine(step.line)])
        later(step.delay ?? 30, () => next(i + 1))
      } else if ('progress' in step) {
        const TICKS = 10
        appendLines([plain(progressLine(step.progress, 0))])
        let k = 0
        const tick = () => {
          k++
          setLines(prev => [...prev.slice(0, -1), plain(progressLine(step.progress, k / TICKS))])
          later(k < TICKS ? step.ms / TICKS : 60, k < TICKS ? tick : () => next(i + 1))
        }
        later(step.ms / TICKS, tick)
      } else if ('confirm' in step) {
        setPending({ question: step.confirm, rest: steps.slice(i + 1) })
        setBusy(false)
      } else {
        step.run()
        next(i + 1)
      }
    }
    next(0)
  }, [appendLines])

  /** Ctrl+C: stop whatever is running and give the prompt back */
  const interrupt = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (pending) appendLines([[...stepLine(pending.question), s(input + '^C')]])
    else if (busy) appendLines([plain('^C')])
    else appendLines([[...promptLine(dir, input), s('^C')]])
    setPending(null); setBusy(false); setInput('')
  }, [pending, busy, dir, input, appendLines])

  const handleSubmit = useCallback(() => {
    const raw = input.trim()
    setInput('')
    setHistIdx(-1)

    // Answering pacman's [Y/n]: Enter or y goes ahead, anything else stops
    if (pending) {
      appendLines([[...stepLine(pending.question), s(raw)]])
      setPending(null)
      if (!raw || /^y(es)?$/i.test(raw)) play(pending.rest)
      return
    }

    if (!raw) {
      appendLines([promptLine(dir, '')])
      return
    }

    const [cmd, ...args] = raw.split(/\s+/)
    if (raw) setHistoryList(h => [...h, raw])

    const result = processCmd(cmd, args, dir, historyList)

    if (result.action === 'clear') {
      setLines([...WELCOME])
      return
    }

    if (result.action?.startsWith('program:')) {
      appendLines([promptLine(dir, raw), ...result.output])
      setProgram(PROGRAMS[result.action.slice(8)])
      return
    }

    if (result.script) {
      appendLines([promptLine(dir, raw)])
      play(result.script)
      return
    }

    if (result.action?.startsWith('open:')) {
      const app = result.action.slice(5)
      appendLines([promptLine(dir, raw)])
      // Any app in the registry, by id, name or alias
      const listApps: Line[] = APP_REGISTRY.filter(a => !a.hidden)
        .map(a => [s(`  ${a.id.padEnd(14)}`, CYAN), s(a.name + (a.externalUrl ? '  (opens a new tab)' : ''), DIM)])
      if (!app) {
        appendLines([plain('Usage: open <app>. Apps you can open:'), ...listApps, EMPTY])
        return
      }
      const found = findApp(app)
      if (found && !found.hidden) {
        openApp(found.id)
        appendLines([dim(`Opening ${found.name}…`)])
      } else {
        appendLines([err(`open: no app called '${app}'. Apps you can open:`), ...listApps, EMPTY])
      }
      return
    }

    if (result.newDir) setDir(result.newDir)
    appendLines([promptLine(dir, raw), ...result.output])
  }, [input, dir, historyList, appendLines, pending, play])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key === 'c') {
      e.preventDefault()
      interrupt()
    } else if (busy) {
      // Output still playing: keys wait, as in a real terminal
      e.preventDefault()
    } else if (e.key === 'Enter') {
      handleSubmit()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      setInput(prev => tabComplete(prev, dir))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHistIdx(prev => {
        const next = prev === -1 ? historyList.length - 1 : Math.max(0, prev - 1)
        if (historyList[next] !== undefined) setInput(historyList[next])
        return next
      })
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHistIdx(prev => {
        const next = prev + 1
        if (next >= historyList.length) { setInput(''); return -1 }
        setInput(historyList[next])
        return next
      })
    }
  }, [handleSubmit, dir, historyList, busy, interrupt])

  return (
    <div
      style={{
        position: 'relative', width: '100%', height: '100%',
        backgroundColor: 'var(--color-bg)', fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-base)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Output + input area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {lines.map((line, i) => (
          // minHeight keeps blank lines, which have no text to give them height
          <div key={i} style={{ lineHeight: '1.6', minHeight: '1.6em', whiteSpace: 'pre' }}>
            {line.map((seg, j) => (
              <span key={j} style={{ color: seg.color ?? WHITE }}>{seg.text}</span>
            ))}
          </div>
        ))}

        {/* Active input line: the prompt, or pacman's question; hidden while output plays */}
        {!busy && <div style={{ display: 'flex', alignItems: 'center', lineHeight: '1.6', whiteSpace: 'pre' }}>
          {(pending ? stepLine(pending.question) : promptSegs(dir)).map((seg, i) => (
            <span key={i} style={{ color: seg.color ?? WHITE }}>{seg.text}</span>
          ))}
          <span style={{ color: WHITE }}>{input}</span>
          <span style={{ animation: 'blink 1s step-end infinite', color: GREEN }}>█</span>
        </div>}

        <div ref={bottomRef} />
      </div>

      {/* Hidden capture input */}
      <input
        ref={inputRef}
        aria-label="Terminal command"
        data-shortcuts="allow"
        value={input}
        autoFocus
        onChange={e => { if (!busy) setInput(e.target.value) }}
        onKeyDown={handleKeyDown}
        style={{
          position: 'absolute', opacity: 0, pointerEvents: 'none',
          width: 1, height: 1, top: 0, left: 0,
        }}
      />

      {/* Full-screen program, until any key */}
      {program && <ProgramCanvas {...program} onExit={stopProgram} />}

      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </div>
  )
}
