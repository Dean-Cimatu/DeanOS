/**
 * Desktop keyboard shortcuts. One list drives both the key handling in
 * Desktop.tsx and the Help window, so the two can't drift apart.
 *
 * Operating systems keep some keys for themselves: Windows takes the
 * Windows key, Alt+Tab and Win+arrows, and Alt+Left is the browser's Back
 * button. So every shortcut has a version that works on any system.
 */

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)
const ALT = isMac ? 'Option' : 'Alt'
const SUPER = isMac ? 'Cmd' : 'Super'

export type ShortcutAction =
  | 'startMenu' | 'nextWindow' | 'snapLeft' | 'snapRight' | 'maximise' | 'restore' | 'help'

export const SHORTCUTS: { keys: string[]; action: string; note?: string }[] = [
  { keys: [`${ALT}+A`, `${SUPER} on its own`], action: 'Open or close the start menu', note: 'On Windows the system keeps the Windows key, so use Alt+A there.' },
  { keys: [`${ALT}+\``, `${ALT}+Tab`], action: 'Switch to the next window', note: 'On Windows the system keeps Alt+Tab, so use Alt+` there.' },
  { keys: [`${ALT}+Shift+Left`], action: 'Snap the window to the left half' },
  { keys: [`${ALT}+Shift+Right`], action: 'Snap the window to the right half' },
  { keys: [`${ALT}+Shift+Up`], action: 'Maximise the window, or restore it' },
  { keys: [`${ALT}+Shift+Down`], action: 'Restore a snapped window, or minimise it' },
  { keys: [`${ALT}+/`], action: 'Show this list of shortcuts' },
  { keys: ['Esc'], action: 'Close the start menu or a tray panel' },
  { keys: ['Tab', 'Shift+Tab'], action: 'Move between buttons and fields' },
  { keys: ['Enter'], action: 'Open the selected desktop icon or search result' },
  { keys: ['Drag to an edge'], action: 'Snap a window to that half, or to the top to maximise' },
  { keys: ['Double-click a title bar'], action: 'Maximise the window, or restore it' },
]

/**
 * The action a key press means, or null. Uses e.code (the physical key) so
 * Option+A on a Mac still counts even though it types "å".
 */
export function matchShortcut(e: KeyboardEvent): ShortcutAction | null {
  if (!e.altKey || e.ctrlKey || e.metaKey) return null
  if (!e.shiftKey) {
    if (e.code === 'KeyA') return 'startMenu'
    if (e.code === 'Backquote' || e.code === 'Tab') return 'nextWindow'
    if (e.code === 'Slash') return 'help'
    return null
  }
  if (e.code === 'ArrowLeft') return 'snapLeft'
  if (e.code === 'ArrowRight') return 'snapRight'
  if (e.code === 'ArrowUp') return 'maximise'
  if (e.code === 'ArrowDown') return 'restore'
  return null
}

/**
 * Shortcuts stay out of the way while someone is typing, so Option+letter
 * can still type accented characters. Inputs marked data-shortcuts="allow"
 * (the terminal) opt back in.
 */
export function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el || el.dataset?.shortcuts === 'allow') return false
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable
}
