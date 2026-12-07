import type { Ref } from 'react'
import { useWindowStore } from '../../store/windowStore'
import { APP_REGISTRY, appForWindow } from '../../data/appRegistry'
import { openApp } from '../../lib/launch'
import { AppIcon } from '../os/AppIcon'
import { Icon } from '../os/Icon'
import { Tray, type TrayProps } from './TrayModules'

const PINNED = ['browser', 'terminal', 'files', 'music', 'photos', 'settings']

/**
 * Guest's panel: one plain strip along the bottom, the layout most people
 * already know. The app menu on the left, pinned and running apps next to
 * it, status and the clock on the right.
 */
export function GuestPanel({ menuOpen, onMenu, menuRef, ...tray }: TrayProps & {
  menuOpen: boolean; onMenu: () => void; menuRef: Ref<HTMLButtonElement>
}) {
  const windows = useWindowStore(s => s.windows)
  const all = Object.values(windows)
  const visible = all.filter(w => !w.minimised)
  const topZ = visible.length ? Math.max(...visible.map(w => w.zIndex)) : -1
  const running = (appId: string) => all.filter(w => appForWindow(w.id)?.id === appId)
  const extra = [...new Set(all.map(w => appForWindow(w.id)?.id).filter((id): id is string => !!id && !PINNED.includes(id)))]

  // A running app comes forward, or tucks away if it's already in front
  const activate = (appId: string) => {
    const ws = useWindowStore.getState()
    const mine = running(appId).sort((a, b) => b.zIndex - a.zIndex)
    if (!mine.length) { openApp(appId); return }
    const front = mine[0]
    if (!front.minimised && front.zIndex === topZ) ws.minimiseWindow(front.id)
    else ws.focusWindow(front.id)
  }

  return (
    <footer
      className="bar"
      style={{
        height: 'var(--bar-height)', flexShrink: 0, position: 'relative', zIndex: 1,
        background: 'var(--bar-bg)', color: 'var(--bar-fg)',
        backdropFilter: 'blur(16px)', borderTop: '1px solid var(--bar-border)',
        display: 'flex', alignItems: 'center', gap: 4, padding: '0 6px',
        // Tray popovers open upwards from a bottom panel
        '--pop-top': 'auto', '--pop-bottom': 'calc(100% + 8px)',
      }}
    >
      <button
        ref={menuRef}
        type="button"
        aria-label="Start menu"
        aria-expanded={menuOpen}
        title="Apps"
        onMouseDown={e => e.stopPropagation()}
        onClick={onMenu}
        className="btn-reset hv-bg"
        style={{
          '--bg': menuOpen ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
          height: 40, padding: '0 12px', borderRadius: 'var(--radius-control)',
          display: 'flex', alignItems: 'center', gap: 8, color: 'var(--bar-fg)', fontWeight: 600,
        }}
      >
        <Icon name="grid" /> Apps
      </button>

      <span aria-hidden style={{ width: 1, height: 24, background: 'var(--bar-border)', margin: '0 4px' }} />

      <nav aria-label="Apps" style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
        {[...PINNED, ...extra].map(id => {
          const app = APP_REGISTRY.find(a => a.id === id)
          if (!app) return null
          const mine = running(id)
          const focused = mine.some(w => !w.minimised && w.zIndex === topZ)
          return (
            <button
              key={id}
              type="button"
              data-app-id={id}
              title={app.name}
              aria-label={mine.length ? `${app.name}, open` : app.name}
              aria-pressed={focused}
              onClick={() => activate(id)}
              className="btn-reset hv-bg"
              style={{
                '--bg': focused ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
                position: 'relative', width: 44, height: 40, borderRadius: 'var(--radius-control)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <AppIcon iconId={app.iconId} size={28} />
              {mine.length > 0 && <span aria-hidden style={{
                position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)',
                width: focused ? 16 : 6, height: 3, borderRadius: 'var(--radius-round)',
                background: focused ? 'var(--color-blue)' : 'var(--bar-muted)',
                transition: 'width var(--duration-fast)',
              }} />}
            </button>
          )
        })}
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Tray {...tray} items={['weather', 'wifi', 'volume', 'battery', 'notif', 'clock']} />
      </div>
    </footer>
  )
}
