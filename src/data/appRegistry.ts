/**
 * Every desktop app, in one place. The start menu, search, the terminal's
 * `open` command, shortcuts and window titles all read from this list, and
 * `openApp()` in src/lib/launch.ts opens any of them.
 */

export type AppCategory = 'internet' | 'system' | 'portfolio' | 'social' | 'media' | 'games' | 'accessories'

export interface AppDefinition {
  /** Window id prefix, and the name `open <id>` accepts in the terminal */
  id: string
  /** Shown in menus, search and the window title */
  name: string
  iconId: string
  category: AppCategory
  description: string
  size: { width: number; height: number }
  /** Only one window at a time; opening it again brings that window forward */
  singleton?: boolean
  /** Opens in a new browser tab instead of a window */
  externalUrl?: string
  /** Opened from a file rather than listed in the start menu */
  hidden?: boolean
  /** Extra words `open` and search accept, e.g. "games" for the game library */
  aliases?: string[]
}

export const APP_REGISTRY: AppDefinition[] = [
  { id: 'browser',       name: 'Browser',        iconId: 'browser',       category: 'internet',    description: 'Browse the web',              size: { width: 960, height: 620 } },
  { id: 'terminal',      name: 'Terminal',       iconId: 'terminal',      category: 'system',      description: 'Command line',                size: { width: 800, height: 500 } },
  { id: 'files',         name: 'Files',          iconId: 'files',         category: 'system',      description: 'Browse the filesystem',       size: { width: 860, height: 540 } },
  { id: 'settings',      name: 'Settings',       iconId: 'settings',      category: 'system',      description: 'Wallpaper, text size and more', size: { width: 760, height: 520 }, singleton: true },
  { id: 'music',         name: 'Music',          iconId: 'music',         category: 'media',       description: 'Spotify playlist',            size: { width: 400, height: 600 }, singleton: true },
  { id: 'photos',        name: 'Photos',         iconId: 'photos',        category: 'media',       description: 'Photo gallery',               size: { width: 760, height: 520 }, singleton: true },
  { id: 'gamelibrary',   name: 'Games',          iconId: 'games',         category: 'games',       description: 'All the games in DeanOS',     size: { width: 600, height: 440 }, singleton: true, aliases: ['games', 'game library'] },
  { id: 'picoracer',     name: 'Pico Racer',     iconId: 'picoracer',     category: 'games',       description: 'Retro racing game',           size: { width: 640, height: 520 }, singleton: true, aliases: ['racer'] },
  { id: 'roguesurvivor', name: 'Rogue Survivor', iconId: 'roguesurvivor', category: 'games',       description: 'Roguelike survival game',     size: { width: 800, height: 600 }, singleton: true, aliases: ['rogue'] },
  { id: 'calculator',    name: 'Calculator',     iconId: 'calculator',    category: 'accessories', description: 'Standard calculator',         size: { width: 280, height: 420 }, singleton: true, aliases: ['calc'] },
  { id: 'weather',       name: 'Weather',        iconId: 'weather',       category: 'accessories', description: 'Live weather for London',     size: { width: 380, height: 600 }, singleton: true },
  { id: 'coderunner',    name: 'Code runner',    iconId: 'code',          category: 'accessories', description: 'Run hello_world.js',          size: { width: 720, height: 500 }, singleton: true, aliases: ['code'] },
  { id: 'help',          name: 'Keyboard shortcuts', iconId: 'info',      category: 'system',      description: 'Every shortcut in DeanOS',    size: { width: 560, height: 520 }, singleton: true, aliases: ['shortcuts', 'keys'] },
  { id: 'fileviewer',    name: 'File viewer',    iconId: 'document',      category: 'accessories', description: 'Read text files',             size: { width: 600, height: 500 }, hidden: true },
  { id: 'linkedin',      name: 'LinkedIn',       iconId: 'linkedin',      category: 'social',      description: 'linkedin.com/in/dean-cimatu', size: { width: 0, height: 0 }, externalUrl: 'https://www.linkedin.com/in/dean-cimatu' },
  { id: 'github',        name: 'GitHub',         iconId: 'github',        category: 'social',      description: 'github.com/Dean-Cimatu',      size: { width: 0, height: 0 }, externalUrl: 'https://github.com/Dean-Cimatu' },
  { id: 'mail',          name: 'Mail',           iconId: 'mail',          category: 'social',      description: 'hello@deancimatu.com',        size: { width: 0, height: 0 }, externalUrl: 'mailto:hello@deancimatu.com' },
]

/** The app a window belongs to, from its id ("terminal-1712..." -> terminal). */
export function appForWindow(windowId: string): AppDefinition | undefined {
  return APP_REGISTRY.find(a => windowId === a.id || windowId.startsWith(a.id + '-'))
}

/** Find an app by id, name or alias, ignoring case and spaces. */
export function findApp(query: string): AppDefinition | undefined {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ')
  const squash = (s: string) => s.toLowerCase().replace(/\s+/g, '')
  return APP_REGISTRY.find(a =>
    a.id === q || squash(a.name) === squash(q) || a.aliases?.some(al => al === q))
}
