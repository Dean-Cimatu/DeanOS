import { useWindowStore } from '../../store/windowStore'
import { APP_REGISTRY } from '../../data/appRegistry'
import { AppIcon } from './AppIcon'

/**
 * One button per open window. Clicking the active window minimises it;
 * clicking any other window brings it to the front (and restores it).
 */
export function TaskbarWindows() {
  const windows = useWindowStore(s => s.windows)
  const { focusWindow, minimiseWindow } = useWindowStore()

  const list = Object.values(windows)
  const visible = list.filter(w => !w.minimised)
  const topZ = visible.length ? Math.max(...visible.map(w => w.zIndex)) : -1

  return (
    <nav aria-label="Open windows" style={{ display: 'flex', gap: '4px', minWidth: 0, flex: 1, overflow: 'hidden', padding: '0 8px' }}>
      {list.map(w => {
        const active = !w.minimised && w.zIndex === topZ
        const iconId = APP_REGISTRY.find(a => w.id === a.id || w.id.startsWith(a.id + '-'))?.iconId ?? w.id.split('-')[0]
        return (
          <button
            key={w.id}
            type="button"
            aria-pressed={active}
            title={w.title}
            onClick={() => (active ? minimiseWindow(w.id) : focusWindow(w.id))}
            className="btn-reset hv-bg"
            style={{
              '--bg': active ? 'var(--color-raised)' : 'transparent', '--bg-hover': 'var(--color-raised)',
              display: 'flex', alignItems: 'center', gap: '6px',
              height: '30px', padding: '0 10px', maxWidth: '180px', minWidth: 0,
              borderRadius: 'var(--radius-control)',
              // Active window gets a blue underline, matching its blue edge
              boxShadow: active ? 'inset 0 -2px 0 var(--color-blue)' : 'none',
              color: w.minimised ? 'var(--color-muted)' : 'var(--color-text)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <AppIcon iconId={iconId} size={16} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.title}</span>
          </button>
        )
      })}
    </nav>
  )
}
