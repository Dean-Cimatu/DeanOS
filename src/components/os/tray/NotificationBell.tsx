import { useState } from 'react'
import { useSystemStore } from '../../../store/systemStore'
import { Icon } from '../Icon'

interface NotificationBellProps {
  open: boolean
  onToggle: () => void
}

export function NotificationBell({ open, onToggle }: NotificationBellProps) {
  const unreadCount = useSystemStore(s => s.unreadCount)
  const dnd = useSystemStore(s => s.dnd)
  // Pulse the badge when a new notification arrives. Comparing with the
  // previous count during render (not in an effect) avoids an extra render;
  // bumping pulseKey remounts the badge, which replays its CSS animation.
  const [prevCount, setPrevCount] = useState(unreadCount)
  const [pulseKey, setPulseKey] = useState(0)
  if (unreadCount !== prevCount) {
    setPrevCount(unreadCount)
    if (unreadCount > prevCount) setPulseKey(k => k + 1)
  }

  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={(unreadCount > 0 ? `Notifications, ${unreadCount > 9 ? '9+' : unreadCount} unread` : 'Notifications') + (dnd ? ', do not disturb on' : '')}
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '3px 7px', borderRadius: 'var(--radius-control)', cursor: 'pointer', height: '30px',
          '--bg': open ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)', transition: 'background-color var(--duration-fast)',
        }}
      >
        {/* Dimmed while do not disturb is on */}
        <span style={{ color: dnd ? 'var(--bar-muted)' : 'var(--bar-icon, var(--bar-fg))', display: 'flex' }}>
          <Icon name="bell" />
        </span>
        {unreadCount > 0 && (
          <span key={pulseKey} style={{
            position: 'absolute', top: '2px', right: '2px',
            width: '14px', height: '14px', borderRadius: 'var(--radius-round)',
            backgroundColor: 'var(--color-red)', fontSize: 'var(--text-xs)', color: 'var(--bar-fg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontFamily: 'var(--font-chrome)',
            animation: pulseKey > 0 ? 'bellPulse var(--duration-slow) var(--ease-out)' : 'none',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      <style>{`@keyframes bellPulse { 0%{transform:scale(0.8)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }`}</style>
    </div>
  )
}
