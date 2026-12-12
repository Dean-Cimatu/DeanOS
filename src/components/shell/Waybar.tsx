import type { ReactNode, Ref } from 'react'
import { useWindowStore, onScreen, WORKSPACES } from '../../store/windowStore'
import { appForWindow } from '../../data/appRegistry'
import { GlyphIcon } from '../os/Icon'
import { GrassBlock } from '../os/GrassBlock'
import { Tray, type TrayProps } from './TrayModules'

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
  const active = useWindowStore(s => s.activeWorkspace)
  const { focusWindow, minimiseWindow, switchWorkspace } = useWindowStore()
  const all = Object.values(windows)
  // Like waybar's taskbar with all-outputs off: only this workspace's windows
  const list = all.filter(w => w.workspace === active)
  const visible = list.filter(w => onScreen(w, active))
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
            {/* The launcher is a grass block, the same block as the neofetch logo */}
            <GrassBlock size={16} />
          </button>
        </Module>
        {/* Workspaces, like hyprland/workspaces: the current one in green,
            ones holding windows in the bar colour, empty ones dim */}
        <Module label="Workspaces">
          {WORKSPACES.map(n => {
            const current = n === active
            const used = all.some(w => w.workspace === n)
            return (
              <button
                key={n}
                type="button"
                aria-label={`Workspace ${n}${used ? '' : ', empty'}`}
                aria-current={current ? 'true' : undefined}
                onClick={() => switchWorkspace(n)}
                className="btn-reset hv-bg"
                style={{
                  '--bg': current ? 'var(--color-blue)' : 'transparent',
                  '--bg-hover': current ? 'var(--color-blue)' : 'var(--bar-hover)',
                  color: current ? 'var(--color-on-accent)' : used ? 'var(--bar-fg)' : 'var(--bar-muted)',
                  fontWeight: current ? 700 : 400,
                  // The current workspace is wider, as in most hyprland rices
                  minWidth: current ? 30 : 22, height: 20, padding: '0 4px',
                  borderRadius: 'var(--radius-control)', textAlign: 'center',
                  transition: 'min-width var(--duration-fast), background-color var(--duration-fast)',
                }}
              >
                {n}
              </button>
            )
          })}
        </Module>
        {list.length > 0 && (
          <Module label="Open windows">
            {list.map(w => {
              const isFocused = w.id === focused?.id
              return (
                <button
                  key={w.id}
                  type="button"
                  data-window-id={w.id}
                  title={w.title}
                  aria-label={w.title}
                  aria-pressed={isFocused}
                  onClick={() => (isFocused ? minimiseWindow(w.id) : focusWindow(w.id))}
                  className="btn-reset hv-bg"
                  style={{
                    '--bg': isFocused ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
                    padding: '3px 5px', borderRadius: 'var(--radius-control)',
                    boxShadow: isFocused ? 'inset 0 -2px 0 var(--color-blue)' : 'none',
                    opacity: w.minimised ? 0.5 : 1,
                  }}
                >
                  {/* Green for the focused window, grey for the rest */}
                  <GlyphIcon iconId={appForWindow(w.id)?.iconId ?? 'document'} size={16} color={isFocused ? 'var(--color-blue)' : 'var(--bar-muted)'} />
                </button>
              )
            })}
          </Module>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--bar-fg)', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: '40vw' }}>
        {focused && <GlyphIcon iconId={appForWindow(focused.id)?.iconId ?? 'document'} size={14} color="var(--color-blue)" />}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{focused ? focused.title.toLowerCase() : 'desktop'}</span>
      </div>

      {/* Tray glyphs take the theme's green; their text stays in the bar colour */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6, '--bar-icon': 'var(--color-blue)' }}>
        <Module><Tray {...tray} items={['weather']} /></Module>
        <Module><Tray {...tray} items={['wifi', 'volume', 'battery']} /></Module>
        <Module><Tray {...tray} items={['notif', 'clock']} /></Module>
      </div>
    </header>
  )
}
