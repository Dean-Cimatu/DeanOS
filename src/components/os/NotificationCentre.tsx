import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useSystemStore } from '../../store/systemStore'
import { useSettingsStore } from '../../store/settingsStore'
import { alpha } from '../../styles/color'

interface NotificationCentreProps {
  onClose: () => void
}

export function NotificationCentre({ onClose }: NotificationCentreProps) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref as React.RefObject<HTMLElement>, onClose)
  const notifications = useSystemStore(s => s.notifications)
  const dismissNotification = useSystemStore(s => s.dismissNotification)
  const clearNotifications = useSystemStore(s => s.clearNotifications)
  const accent = useSettingsStore(s => s.accentColor)

  return (
    <motion.div
      ref={ref}
      initial={{ x: 320 }}
      animate={{ x: 0 }}
      exit={{ x: 320 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', right: 0, top: 0, height: '100%', width: '320px',
        backgroundColor: 'var(--color-raised)', borderLeft: '1px solid var(--color-raised)',
        boxShadow: '-20px 0 60px color-mix(in srgb, var(--color-shadow) 40%, transparent)', zIndex: 9998,
        display: 'flex', flexDirection: 'column',
        fontFamily: 'var(--font-ui)',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--color-raised)', flexShrink: 0,
      }}>
        <span style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700 }}>Notifications</span>
        <button
          onClick={clearNotifications}
          style={{
            background: 'none', border: 'none', color: 'var(--color-muted)', fontSize: 'var(--text-xs)',
            cursor: 'pointer', fontFamily: 'var(--font-mono)', padding: '2px 6px', borderRadius: 'var(--radius-control)',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-muted)')}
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
          <div
            key={n.id}
            style={{
              padding: '12px 12px 12px 0', borderBottom: '1px solid var(--color-raised)',
              borderLeft: `3px solid ${accent}`,
              backgroundColor: n.read ? 'transparent' : alpha(accent, 10),
              display: 'flex', gap: '10px', position: 'relative', transition: 'background-color var(--duration-fast)',
              paddingLeft: '12px',
            }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--color-raised)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = n.read ? 'transparent' : alpha(accent, 10))}
          >
            <div style={{ flex: 1, paddingRight: '16px' }}>
              <div style={{ color: accent, fontSize: 'var(--text-sm)', fontWeight: 600 }}>{n.title}</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginTop: '2px' }}>{n.message}</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginTop: '4px' }}>
                {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <button
              onClick={() => dismissNotification(n.id)}
              style={{
                position: 'absolute', top: '8px', right: '10px',
                background: 'none', border: 'none', color: 'var(--color-muted)', fontSize: 'var(--text-lg)',
                cursor: 'pointer', lineHeight: 1, padding: '2px 4px', borderRadius: 'var(--radius-control)',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-muted)')}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
