import type { ReactNode, Ref } from 'react'
import { useWindowStore } from '../../store/windowStore'
import { appForWindow } from '../../data/appRegistry'
import { GlyphIcon, NerdGlyph } from '../os/Icon'
import { NERD_GLYPHS } from '../os/nerdGlyphs'
import { Tray, type TrayProps } from './TrayModules'

/**
 * One tray widget in its own Gruvbox colour, like a waybar config where
 * every module has its own colour. Overriding --bar-fg tints just this one.
 */
function Tinted({ color, children }: { color: string; children: ReactNode }) {
  return <span style={{ display: 'contents', '--bar-fg': color, '--bar-muted': color }}>{children}</span>
}

/** A rounded module on the bar, waybar style. */
function Module({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div role={label ? 'group' : undefined} aria-label={label} style={{
      display: 'flex', alignItems: 'center', gap: 2, height: 26, padding: '0 4px',
      background: 'var(--color-surface)', borderRadius: 'var(--radius-control)',
    }}>
      {children}
    </div>
  )
}

/**
 * Dean's bar, like a riced waybar: a slim strip of modules floating above
 * the windows. Launcher and open windows on the left, the focused window's
 * title in the middle, status modules on the right, all in monospace.
 */
export function Waybar({ menuOpen, onMenu, menuRef, ...tray }: TrayProps & {
  menuOpen: boolean; onMenu: () => void; menuRef: Ref<HTMLButtonElement>
}) {
  const windows = useWindowStore(s => s.windows)
  const { focusWindow, minimiseWindow } = useWindowStore()
  const list = Object.values(windows)
  const visible = list.filter(w => !w.minimised)
  const topZ = visible.length ? Math.max(...visible.map(w => w.zIndex)) : -1
  const focused = visible.find(w => w.zIndex === topZ)

  return (
    <header
      className="bar"
      style={{
        height: 'var(--bar-height)', flexShrink: 0, position: 'relative', zIndex: 1,
        background: 'var(--bar-bg)', color: 'var(--bar-fg)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
        display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 8, padding: '0 8px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
        <Module>
          <button
            ref={menuRef}
            type="button"
            aria-label="Start menu"
            aria-expanded={menuOpen}
            title="deanos"
            onMouseDown={e => e.stopPropagation()}
            onClick={onMenu}
            className="btn-reset hv-bg"
            style={{
              '--bg': menuOpen ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
              color: 'var(--color-blue)', padding: '2px 8px', borderRadius: 'var(--radius-control)',
              display: 'flex', alignItems: 'center',
            }}
          >
            {/* The launcher is Tux, like a waybar custom/launcher module */}
            <NerdGlyph codepoint={NERD_GLYPHS.tux} size={16} />
          </button>
        </Module>
        {list.length > 0 && (
          <Module label="Open windows">
            {list.map(w => {
              const active = w.id === focused?.id
              return (
                <button
                  key={w.id}
                  type="button"
                  data-window-id={w.id}
                  title={w.title}
                  aria-label={w.title}
                  aria-pressed={active}
                  onClick={() => (active ? minimiseWindow(w.id) : focusWindow(w.id))}
                  className="btn-reset hv-bg"
                  style={{
                    '--bg': active ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
                    padding: '3px 5px', borderRadius: 'var(--radius-control)',
                    boxShadow: active ? 'inset 0 -2px 0 var(--color-blue)' : 'none',
                    opacity: w.minimised ? 0.5 : 1,
                  }}
                >
                  <GlyphIcon iconId={appForWindow(w.id)?.iconId ?? 'document'} size={16} />
                </button>
              )
            })}
          </Module>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--bar-fg)', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: '40vw' }}>
        {focused && <GlyphIcon iconId={appForWindow(focused.id)?.iconId ?? 'document'} size={14} />}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{focused ? focused.title.toLowerCase() : 'desktop'}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
        <Module><Tinted color="var(--glyph-orange)"><Tray {...tray} items={['weather']} /></Tinted></Module>
        <Module>
          <Tinted color="var(--glyph-sky)"><Tray {...tray} items={['wifi']} /></Tinted>
          <Tinted color="var(--glyph-purple)"><Tray {...tray} items={['volume']} /></Tinted>
          <Tinted color="var(--glyph-green)"><Tray {...tray} items={['battery']} /></Tinted>
        </Module>
        <Module>
          <Tinted color="var(--glyph-yellow)"><Tray {...tray} items={['notif']} /></Tinted>
          <Tinted color="var(--glyph-blue)"><Tray {...tray} items={['clock']} /></Tinted>
        </Module>
      </div>
    </header>
  )
}
