import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useSystemStore } from '../../store/systemStore'
import { ALL_APPS, FILE_ENTRIES } from '../../data/menuEntries'
import { openApp, openDesktopFile } from '../../lib/launch'
import { GlyphIcon, Icon } from '../os/Icon'

/**
 * Dean's launcher, in the style of rofi: one box in the middle of the
 * screen, a prompt and a search field, a plain list underneath and the
 * modes along the bottom. Typing filters, the arrows (or Ctrl+J/K) move,
 * Enter opens, Tab switches mode and Escape closes. Guest keeps the
 * start menu.
 */

type Mode = 'apps' | 'files' | 'power'
const MODES: Mode[] = ['apps', 'files', 'power']

interface Item {
  id: string
  name: string
  /** App icon (coloured glyph) or interface icon (power actions) */
  icon: { app: string } | { ui: string }
  /** Extra words that match a search, e.g. "spotify" finds music */
  keywords: string
  run: () => void
}

const session = () => useSystemStore.getState()

const ITEMS: Record<Mode, Item[]> = {
  apps: ALL_APPS.map(a => ({
    id: a.id, name: a.name.toLowerCase(), icon: { app: a.iconId },
    keywords: [a.description, ...(a.aliases ?? [])].join(' ').toLowerCase(),
    run: () => openApp(a.appId, { initialPage: a.initialPage }),
  })),
  files: [
    { id: 'home', name: '~/', icon: { app: 'folder' }, keywords: 'home files folder', run: () => openApp('files') },
    ...FILE_ENTRIES.map(f => ({
      id: f.id, name: f.name.toLowerCase(), icon: { app: f.iconId }, keywords: '',
      run: () => openDesktopFile(f),
    })),
  ],
  power: [
    { id: 'lock',     name: 'lock',      icon: { ui: 'lock' },    keywords: 'screen',         run: () => session().lock() },
    { id: 'logout',   name: 'log out',   icon: { ui: 'logout' },  keywords: 'switch user',    run: () => session().logout() },
    { id: 'restart',  name: 'restart',   icon: { ui: 'refresh' }, keywords: 'reboot',         run: () => session().restart() },
    { id: 'shutdown', name: 'power off', icon: { ui: 'power' },   keywords: 'shut down halt', run: () => session().shutdown() },
  ],
}

export default function Launcher({ onClose }: { onClose: (returnFocus?: boolean) => void }) {
  const [mode, setMode] = useState<Mode>('apps')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  useEffect(() => { inputRef.current?.focus() }, [])

  const q = query.trim().toLowerCase()
  const results = useMemo(
    () => ITEMS[mode].filter(i => !q || i.name.includes(q) || i.keywords.includes(q)),
    [mode, q],
  )
  // Keep the highlight on a real row as the list changes
  const active = Math.min(selected, Math.max(0, results.length - 1))

  // Keep the highlighted row in view while moving with the keys
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active, results])

  const run = (item: Item | undefined) => {
    if (!item) return
    onClose()
    item.run()
  }
  const switchMode = (next: Mode) => { setMode(next); setSelected(0) }
  const move = (by: number) => {
    if (!results.length) return
    setSelected((active + by + results.length) % results.length)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const ctrl = e.ctrlKey && !e.metaKey && !e.altKey
    if (e.key === 'ArrowDown' || (ctrl && (e.key === 'j' || e.key === 'n'))) { e.preventDefault(); move(1) }
    else if (e.key === 'ArrowUp' || (ctrl && (e.key === 'k' || e.key === 'p'))) { e.preventDefault(); move(-1) }
    else if (e.key === 'Enter') { e.preventDefault(); run(results[active]) }
    else if (e.key === 'Tab') {
      e.preventDefault()
      const i = MODES.indexOf(mode)
      switchMode(MODES[(i + (e.shiftKey ? MODES.length - 1 : 1)) % MODES.length])
    } else if (e.key === 'Escape') { e.preventDefault(); onClose(true) }
  }

  const optionId = (i: number) => `${listId}-opt-${i}`

  return (
    <div
      role="dialog"
      aria-label="Launcher"
      onMouseDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
      onKeyDown={onKey}
      style={{
        position: 'absolute', top: '16%', left: '50%', transform: 'translateX(-50%)',
        width: 560, maxWidth: 'calc(100% - 32px)', zIndex: 2000,
        background: 'var(--color-bg)', border: '2px solid var(--win-border-active)',
        borderRadius: 'var(--radius-window)', boxShadow: 'var(--shadow-menu)',
        fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: 'var(--color-text)',
        overflow: 'hidden',
      }}
    >
      {/* Prompt and search, like rofi's inputbar */}
      <div className="field" style={{
        display: 'flex', alignItems: 'center', gap: 10, margin: 10, padding: '6px 10px 6px 6px',
        background: 'var(--color-surface)', borderRadius: 'var(--radius-control)',
      }}>
        <span style={{
          padding: '2px 8px', borderRadius: 'var(--radius-control)',
          background: 'var(--color-blue)', color: 'var(--color-on-accent)', fontWeight: 700,
        }}>{mode}</span>
        <input
          ref={inputRef}
          value={query}
          onChange={e => { setQuery(e.target.value); setSelected(0) }}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={results.length ? optionId(active) : undefined}
          aria-label={`Search ${mode}`}
          placeholder="type to search"
          spellCheck={false}
          autoComplete="off"
          style={{
            flex: 1, minWidth: 0, background: 'none', border: 'none', outline: 'none',
            color: 'var(--color-text)', font: 'inherit', caretColor: 'var(--color-blue)',
          }}
        />
        <span aria-hidden style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>
          {results.length}/{ITEMS[mode].length}
        </span>
      </div>

      {/* The list */}
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={mode}
        // Exactly ten 30px rows, like rofi's fixed number of lines
        style={{ listStyle: 'none', margin: 0, padding: '0 10px', maxHeight: 300, overflowY: 'auto' }}
      >
        {results.map((item, i) => {
          const on = i === active
          return (
            <li
              key={item.id}
              id={optionId(i)}
              role="option"
              aria-selected={on}
              onMouseMove={() => { if (!on) setSelected(i) }}
              onClick={() => run(item)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, height: 30, padding: '0 10px', cursor: 'pointer',
                borderRadius: 'var(--radius-control)',
                background: on ? 'var(--color-raised)' : 'transparent',
                color: on ? 'var(--color-blue)' : 'var(--color-text)',
              }}
            >
              {'app' in item.icon
                ? <GlyphIcon iconId={item.icon.app} size={18} />
                : <span style={{ display: 'flex', color: 'var(--color-muted)' }}><Icon name={item.icon.ui} size={18} /></span>}
              {item.name}
            </li>
          )
        })}
      </ul>
      {results.length === 0 && (
        <div role="status" style={{ padding: '6px 20px', color: 'var(--color-muted)' }}>
          no matches for "{query}"
        </div>
      )}

      {/* Modes, like rofi's mode switcher. Tab cycles through them */}
      <div style={{ display: 'flex', gap: 6, padding: '12px 10px 10px' }}>
        {MODES.map(m => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            tabIndex={-1}
            onClick={() => { switchMode(m); inputRef.current?.focus() }}
            className="btn-reset hv-bg"
            style={{
              flex: 1, padding: '4px 0', textAlign: 'center', borderRadius: 'var(--radius-control)', font: 'inherit', fontSize: 'var(--text-sm)',
              '--bg': m === mode ? 'var(--color-raised)' : 'var(--color-surface)', '--bg-hover': 'var(--color-raised)',
              color: m === mode ? 'var(--color-blue)' : 'var(--color-muted)',
            }}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}
