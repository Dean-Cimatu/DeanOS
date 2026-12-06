import { useState } from 'react'
import { useSystemStore } from '../../../store/systemStore'

interface NotificationBellProps {
  open: boolean
  onToggle: () => void
}

export function NotificationBell({ open, onToggle }: NotificationBellProps) {
  const unreadCount = useSystemStore(s => s.unreadCount)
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
        aria-label="Notifications"
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '3px 7px', borderRadius: 'var(--radius-control)', cursor: 'pointer', height: '30px',
          '--bg': open ? 'var(--color-raised)' : 'transparent', '--bg-hover': 'var(--color-raised)', transition: 'background-color var(--duration-fast)',
        }}
      >
        <svg width="16" height="17" viewBox="0 0 16 17" fill="none">
          <path d="M8 1C5.515 1 3.5 3.015 3.5 5.5V9.5L2 11.5h12L12.5 9.5V5.5C12.5 3.015 10.485 1 8 1z" fill="var(--color-muted)" />
          <path d="M6.5 13.5a1.5 1.5 0 0 0 3 0" stroke="var(--color-muted)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        {unreadCount > 0 && (
          <span key={pulseKey} style={{
            position: 'absolute', top: '2px', right: '2px',
            width: '14px', height: '14px', borderRadius: 'var(--radius-round)',
            backgroundColor: 'var(--color-red)', fontSize: 'var(--text-xs)', color: 'var(--color-text)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontFamily: 'var(--font-ui)',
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
