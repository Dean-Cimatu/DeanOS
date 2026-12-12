import { safeStorage } from '../../lib/storage'

/**
 * A pretend pacman. The catalogue is small, but the output follows the real
 * pacman closely: the root check, "resolving dependencies...", the package
 * table, the [Y/n] question and the progress bars. Installed packages are
 * remembered between visits, and each one adds commands to the terminal.
 */

export interface Package {
  name: string
  version: string
  repo: 'core' | 'extra' | 'deanos'
  description: string
  /** Download and installed size in KiB */
  download: number
  installed: number
  /** Commands the package adds to the terminal */
  commands: string[]
  /** Printed after installing, like a real package's install script */
  note?: string
  /** Installed out of the box */
  base?: boolean
}

export const PACKAGES: Package[] = [
  { name: 'cmatrix',  version: '2.0-4',   repo: 'extra',  description: 'A curses-based scrolling "Matrix"-like screen', download: 18.2, installed: 41.6, commands: ['cmatrix', 'matrix'], base: true },
  { name: 'cowsay',   version: '3.8.4-1', repo: 'extra',  description: 'Configurable talking cow', download: 21.4, installed: 75.3, commands: ['cowsay'], note: "Try 'cowsay hello'." },
  { name: 'pipes.sh', version: '1.3.0-2', repo: 'extra',  description: 'Animated pipes terminal screensaver', download: 7.9, installed: 19.0, commands: ['pipes', 'pipes.sh'], base: true },
  { name: 'snake',    version: '1.0-1',   repo: 'deanos', description: 'Snake, in the terminal', download: 12.6, installed: 33.8, commands: ['snake'], note: "Type 'snake' to play. Arrow keys or hjkl move, q quits." },
]

// ── Installed state ────────────────────────────────────────────────────────

const KEY = 'deanos-packages'

function load(): Set<string> {
  try {
    const saved = JSON.parse(safeStorage.getItem(KEY) as string)
    if (Array.isArray(saved)) return new Set(saved.filter(n => typeof n === 'string'))
  } catch { /* nothing saved yet, or unreadable: start from the base set */ }
  return new Set(PACKAGES.filter(p => p.base).map(p => p.name))
}

const installed = load()
const save = () => safeStorage.setItem(KEY, JSON.stringify([...installed]))

export const isInstalled = (name: string) => installed.has(name)
export const installedCount = () => installed.size

/** The package that provides a command, if it is installed */
export const commandInstalled = (cmd: string) =>
  PACKAGES.some(p => p.commands.includes(cmd) && installed.has(p.name))

/** Every command that installed packages add, for help and tab completion */
export const installedCommands = () =>
  PACKAGES.filter(p => installed.has(p.name)).map(p => p.commands[0])

// ── Script: what the terminal prints, step by step ─────────────────────────

/** How a line is coloured: pacman's bold "::" headings, errors, warnings */
export type Tone = 'plain' | 'head' | 'error' | 'warn' | 'dim' | 'ok'

export type Step =
  | { line: string; tone?: Tone; delay?: number }
  /** An animated progress bar, ending at 100% */
  | { progress: string; ms: number }
  /** Ask [Y/n] and wait. Enter or y carries on; anything else stops. */
  | { confirm: string }
  | { run: () => void }

const BAR = 22
/** One pacman progress line: label, then [####----] and a percentage */
export function progressLine(label: string, done: number): string {
  const n = Math.round(done * BAR)
  return `${label.padEnd(46)} [${'#'.repeat(n)}${'-'.repeat(BAR - n)}] ${String(Math.round(done * 100)).padStart(3)}%`
}

const mib = (kib: number) => `${(kib / 1024).toFixed(2)} MiB`
const full = (p: Package) => `${p.name}-${p.version}`

const ROOT_ERROR: Step[] = [{ line: 'error: you cannot perform this operation unless you are root.', tone: 'error' }]

const USAGE: Step[] = [
  { line: 'usage:  pacman <operation> [...]' },
  { line: 'operations:' },
  { line: '    pacman -S   <package>   install a package' },
  { line: '    pacman -Ss  [search]    search the repositories' },
  { line: '    pacman -Q               list installed packages' },
  { line: '    pacman -R   <package>   remove a package' },
  { line: '    pacman -Syu             update the system' },
  { line: '' },
  { line: "Installing and removing need root: try 'sudo pacman -S snake'.", tone: 'dim' },
]

function install(names: string[], noconfirm: boolean): Step[] {
  const missing = names.filter(n => !PACKAGES.some(p => p.name === n))
  if (missing.length) return missing.map(n => ({ line: `error: target not found: ${n}`, tone: 'error' as Tone }))
  const pkgs = names.map(n => PACKAGES.find(p => p.name === n)!)

  const steps: Step[] = []
  for (const p of pkgs) {
    if (installed.has(p.name)) steps.push({ line: `warning: ${full(p)} is up to date -- reinstalling`, tone: 'warn' })
  }
  const total = pkgs.length
  steps.push(
    { line: 'resolving dependencies...', delay: 250 },
    { line: 'looking for conflicting packages...', delay: 200 },
    { line: '' },
    { line: `Packages (${total}) ${pkgs.map(full).join('  ')}` },
    { line: '' },
    { line: `Total Download Size:   ${mib(pkgs.reduce((a, p) => a + p.download, 0))}` },
    { line: `Total Installed Size:  ${mib(pkgs.reduce((a, p) => a + p.installed, 0))}` },
    { line: '' },
  )
  if (!noconfirm) steps.push({ confirm: ':: Proceed with installation? [Y/n] ' })
  steps.push({ line: ':: Retrieving packages...', tone: 'head' })
  for (const p of pkgs) steps.push({ progress: ` ${full(p)}-any  ${p.download.toFixed(1)} KiB`, ms: 500 + p.download * 30 })
  for (const phase of ['checking keys in keyring', 'checking package integrity', 'loading package files', 'checking for file conflicts']) {
    steps.push({ progress: `(${total}/${total}) ${phase}`, ms: 280 })
  }
  steps.push({ line: ':: Processing package changes...', tone: 'head' })
  pkgs.forEach((p, i) => {
    steps.push({ progress: `(${i + 1}/${total}) installing ${p.name}`, ms: 450 })
    steps.push({ run: () => { installed.add(p.name); save() } })
    if (p.note) steps.push({ line: `==> ${p.note}`, tone: 'ok' })
  })
  return steps
}

function remove(names: string[], noconfirm: boolean): Step[] {
  const missing = names.filter(n => !installed.has(n))
  if (missing.length) return missing.map(n => ({ line: `error: target not found: ${n}`, tone: 'error' as Tone }))
  const pkgs = names.map(n => PACKAGES.find(p => p.name === n)!)
  const total = pkgs.length
  const steps: Step[] = [
    { line: 'checking dependencies...', delay: 250 },
    { line: '' },
    { line: `Packages (${total}) ${pkgs.map(full).join('  ')}` },
    { line: '' },
    { line: `Total Removed Size:  ${mib(pkgs.reduce((a, p) => a + p.installed, 0))}` },
    { line: '' },
  ]
  if (!noconfirm) steps.push({ confirm: ':: Do you want to remove these packages? [Y/n] ' })
  steps.push({ line: ':: Processing package changes...', tone: 'head' })
  pkgs.forEach((p, i) => {
    steps.push({ progress: `(${i + 1}/${total}) removing ${p.name}`, ms: 350 })
    steps.push({ run: () => { installed.delete(p.name); save() } })
  })
  return steps
}

/**
 * Run pacman. `root` is true when it came through sudo. Returns the steps
 * for the terminal to play.
 */
export function pacman(args: string[], root: boolean): Step[] {
  const op = args.find(a => a.startsWith('-')) ?? ''
  const targets = args.filter(a => !a.startsWith('-'))
  const noconfirm = args.includes('--noconfirm')

  if (!op) return [{ line: 'error: no operation specified (use -h for help)', tone: 'error' }]
  if (op === '-h' || op === '--help') return USAGE

  if (op === '-Ss') {
    const q = targets.join(' ').toLowerCase()
    const hits = PACKAGES.filter(p => !q || p.name.includes(q) || p.description.toLowerCase().includes(q))
    return hits.flatMap(p => [
      { line: `${p.repo}/${p.name} ${p.version}${installed.has(p.name) ? ' [installed]' : ''}`, tone: 'head' as Tone },
      { line: `    ${p.description}` },
    ])
  }

  if (op === '-Q' || op === '-Qe') {
    return PACKAGES.filter(p => installed.has(p.name)).map(p => ({ line: `${p.name} ${p.version}` }))
  }

  if (op === '-Syu' || op === '-Sy') {
    if (!root) return ROOT_ERROR
    return [
      { line: ':: Synchronizing package databases...', tone: 'head' },
      { line: ' core is up to date', delay: 200 },
      { line: ' extra is up to date', delay: 200 },
      { line: ' deanos is up to date', delay: 200 },
      ...(op === '-Syu' ? [
        { line: ':: Starting full system upgrade...', tone: 'head' as Tone },
        { line: ' there is nothing to do' },
      ] : []),
    ]
  }

  if (op === '-S' || op === '-R' || op === '-Rs' || op === '-Rns') {
    if (!root) return ROOT_ERROR
    if (!targets.length) return [{ line: 'error: no targets specified (use -h for help)', tone: 'error' }]
    return op === '-S' ? install(targets, noconfirm) : remove(targets, noconfirm)
  }

  return [{ line: `error: invalid option '${op}'`, tone: 'error' }]
}

// ── cowsay ─────────────────────────────────────────────────────────────────

/** cowsay's speech bubble, wrapped at 40 columns, and its cow */
export function cowsay(text: string): string[] {
  const words = (text || 'moo').split(/\s+/)
  const rows: string[] = []
  let row = ''
  for (const w of words) {
    if (row && (row + ' ' + w).length > 40) { rows.push(row); row = w }
    else row = row ? `${row} ${w}` : w
  }
  rows.push(row)
  const width = Math.max(...rows.map(r => r.length))
  const pad = (r: string) => r.padEnd(width)
  const bubble = rows.length === 1
    ? [`< ${rows[0]} >`]
    : rows.map((r, i) => {
      const [l, rr] = i === 0 ? ['/', '\\'] : i === rows.length - 1 ? ['\\', '/'] : ['|', '|']
      return `${l} ${pad(r)} ${rr}`
    })
  return [
    ' ' + '_'.repeat(width + 2),
    ...bubble,
    ' ' + '-'.repeat(width + 2),
    '        \\   ^__^',
    '         \\  (oo)\\_______',
    '            (__)\\       )\\/\\',
    '                ||----w |',
    '                ||     ||',
  ]
}
