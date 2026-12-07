import { useWindowStore } from '../../store/windowStore'
import { APP_REGISTRY, appForWindow } from '../../data/appRegistry'
import { openApp } from '../../lib/launch'
import { AppIcon } from '../os/AppIcon'

const PINNED = ['browser', 'terminal', 'files', 'music', 'photos', 'settings']

/**
 * Guest's dock, like Ubuntu's: pinned apps plus anything running, with a
 * dot under running apps. Clicking a running app brings it forward, or
 * tucks it away if it's already in front.
 */
export function Dock() {
  const windows = useWindowStore(s => s.windows)
  const all = Object.values(windows)
  const visible = all.filter(w => !w.minimised)
  const topZ = visible.length ? Math.max(...visible.map(w => w.zIndex)) : -1
  const running = (appId: string) => all.filter(w => appForWindow(w.id)?.id === appId)
  const extra = [...new Set(all.map(w => appForWindow(w.id)?.id).filter((id): id is string => !!id && !PINNED.includes(id)))]

  const activate = (appId: string) => {
    const ws = useWindowStore.getState()
    const mine = running(appId).sort((a, b) => b.zIndex - a.zIndex)
    if (!mine.length) { openApp(appId); return }
    const front = mine[0]
    if (!front.minimised && front.zIndex === topZ) ws.minimiseWindow(front.id)
    else ws.focusWindow(front.id)
  }

  return (
    <nav aria-label="Dock" style={{ display: 'flex', justifyContent: 'center', padding: '6px 0 8px', flexShrink: 0, zIndex: 1000 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4, padding: 6,
        background: 'color-mix(in srgb, var(--color-surface) 80%, transparent)',
        backdropFilter: 'blur(12px)', borderRadius: 18, boxShadow: 'var(--shadow-menu)',
      }}>
        {[...PINNED, ...extra].map(id => {
          const app = APP_REGISTRY.find(a => a.id === id)
          if (!app) return null
          const open = running(id).length > 0
          return (
            <button
              key={id}
              type="button"
              data-app-id={id}
              title={app.name}
              aria-label={open ? `${app.name}, open` : app.name}
              onClick={() => activate(id)}
              className="btn-reset hv-bg hv-press"
              style={{
                '--bg': 'transparent', '--bg-hover': 'color-mix(in srgb, var(--color-text) 8%, transparent)',
                position: 'relative', padding: 4, borderRadius: 12,
              }}
            >
              <AppIcon iconId={app.iconId} size={44} />
              {open && <span aria-hidden style={{
                position: 'absolute', bottom: -3, left: '50%', transform: 'translateX(-50%)',
                width: 5, height: 5, borderRadius: 'var(--radius-round)', background: 'var(--color-text)',
              }} />}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
