import type { Ref } from 'react'
import { Tray, type TrayProps } from './TrayModules'

/**
 * Guest's top bar, like GNOME Shell: Activities on the left, the clock in
 * the middle, status icons on the right, on a black strip.
 */
export function GnomeTopBar({ menuOpen, onMenu, menuRef, ...tray }: TrayProps & {
  menuOpen: boolean; onMenu: () => void; menuRef: Ref<HTMLButtonElement>
}) {
  return (
    <header
      className="bar"
      style={{
        height: 'var(--bar-height)', flexShrink: 0, zIndex: 1000,
        background: 'var(--bar-bg)', color: 'var(--bar-fg)',
        display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', padding: '0 6px',
        fontSize: 'var(--text-md)', fontWeight: 600,
      }}
    >
      <div>
        <button
          ref={menuRef}
          type="button"
          aria-label="Start menu"
          aria-expanded={menuOpen}
          onMouseDown={e => e.stopPropagation()}
          onClick={onMenu}
          className="btn-reset hv-bg"
          style={{
            '--bg': menuOpen ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
            color: 'var(--bar-fg)', padding: '3px 12px', borderRadius: 'var(--radius-round)', fontWeight: 600,
          }}
        >
          Activities
        </button>
      </div>
      <div><Tray {...tray} items={['clock']} /></div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
        <Tray {...tray} items={['weather', 'notif', 'wifi', 'volume', 'battery']} />
      </div>
    </header>
  )
}
