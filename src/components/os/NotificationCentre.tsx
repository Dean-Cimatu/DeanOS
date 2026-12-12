import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useSystemStore } from '../../store/systemStore'
import { statusColor } from '../../styles/color'
import { Icon } from './Icon'

interface NotificationCentreProps {
  onClose: () => void
}

export function NotificationCentre({ onClose }: NotificationCentreProps) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref as React.RefObject<HTMLElement>, onClose)
  const notifications = useSystemStore(s => s.notifications)
  const dismissNotification = useSystemStore(s => s.dismissNotification)
  const clearNotifications = useSystemStore(s => s.clearNotifications)
  const markAllRead = useSystemStore(s => s.markAllRead)
  const dnd = useSystemStore(s => s.dnd)
  const setDnd = useSystemStore(s => s.setDnd)

  // Opening the list counts as reading it, which clears the bell's badge
  useEffect(() => { markAllRead() }, [markAllRead, notifications.length])

  return (
    <motion.div
      ref={ref}
      initial={{ x: 320 }}
      animate={{ x: 0 }}
      exit={{ x: 320 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      // The desktop closes tray panels on mouse-down; stop it here, or every
      // button in the panel (Clear all, dismiss) closed it before the click
      onMouseDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', right: 0, top: 0, height: '100%', width: '320px',
        backgroundColor: 'var(--color-surface)', borderLeft: '1px solid var(--color-raised)',
        boxShadow: 'var(--shadow-menu)', zIndex: 9998,
        display: 'flex', flexDirection: 'column',
        fontFamily: 'var(--font-chrome)',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--color-raised)', flexShrink: 0,
      }}>
        <h2 style={{ margin: 0, color: 'var(--color-text)', fontSize: 'var(--text-md)', fontWeight: 700 }}>Notifications</h2>
        <button type="button" className="hv-fg"
          onClick={clearNotifications}
          style={{
            '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
            background: 'none', border: 'none', fontSize: 'var(--text-sm)',
            cursor: 'pointer', fontFamily: 'var(--font-chrome)', padding: '2px 6px', borderRadius: 'var(--radius-control)',
          }}
        >
          Clear all
        </button>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)', fontSize: 'var(--text-base)' }}>
            No notifications
          </div>
        ) : notifications.map(n => (
          <div className="hv-bg"
            key={n.id}
            style={{
              '--bg': n.read ? 'transparent' : 'var(--color-bg)', '--bg-hover': 'var(--color-raised)',
              padding: '12px 12px 12px 0', borderBottom: '1px solid var(--color-raised)',
              borderLeft: `3px solid ${statusColor(n.type)}`,
              display: 'flex', gap: '10px', position: 'relative', transition: 'background-color var(--duration-fast)',
              paddingLeft: '12px',
            }}
          >
            <div style={{ flex: 1, paddingRight: '16px' }}>
              <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 600 }}>{n.title}</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', marginTop: '2px' }}>{n.message}</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginTop: '4px' }}>
                {/* 24-hour, like the clock on both profiles */}
                {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
              </div>
            </div>
            <button type="button" aria-label={`Dismiss ${n.title}`} className="btn-reset hv-fg"
              onClick={() => dismissNotification(n.id)}
              style={{
                '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
                position: 'absolute', top: '10px', right: '10px', display: 'flex',
                padding: '2px', borderRadius: 'var(--radius-control)',
              }}
            >
              <Icon name="close" />
            </button>
          </div>
        ))}
      </div>

      {/* Do not disturb, as in GNOME and swaync: notifications still arrive here but don't pop up */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderTop: '1px solid var(--color-raised)', flexShrink: 0,
      }}>
        <span id="dnd-label" style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)' }}>Do not disturb</span>
        <button
          type="button"
          role="switch"
          aria-checked={dnd}
          aria-labelledby="dnd-label"
          onClick={() => setDnd(!dnd)}
          className="btn-reset"
          style={{
            width: 40, height: 22, borderRadius: 11, position: 'relative', flexShrink: 0,
            background: dnd ? 'var(--color-blue)' : 'var(--color-raised)',
            transition: 'background-color var(--duration-fast)',
          }}
        >
          <span aria-hidden style={{
            position: 'absolute', top: 3, left: dnd ? 21 : 3, width: 16, height: 16, borderRadius: '50%',
            background: dnd ? 'var(--color-on-accent)' : 'var(--color-text)',
            transition: 'left var(--duration-fast)',
          }} />
        </button>
      </div>
    </motion.div>
  )
}
