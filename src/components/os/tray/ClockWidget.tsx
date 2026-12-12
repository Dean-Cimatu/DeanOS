import { useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useSystemStore } from '../../../store/systemStore'
import { CalendarPopover } from './CalendarPopover'
import { useProfile } from '../../../hooks/useProfile'

export function ClockWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const currentTime = useSystemStore((state) => state.currentTime)
  const containerRef = useRef<HTMLDivElement>(null)

  // Drive the store clock from here
  useEffect(() => {
    const interval = setInterval(() => {
      useSystemStore.getState().tickClock()
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const timeStr = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  // GNOME: "Mon 7 Dec 12:50". Waybar (Dean): "mon 07 12:50" in monospace.
  const profile = useProfile()
  const label = profile === 'dean'
    ? `${currentTime.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit' }).toLowerCase().replace(',', '')}  ${timeStr}`
    : `${currentTime.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')}  ${timeStr}`

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative' }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        // The name includes the visible text, so voice control users can say what they see (WCAG 2.5.3)
        aria-label={`Calendar, ${label}`}
        aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '2px 10px',
          '--bg': open ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
          cursor: 'pointer',
          transition: 'background-color var(--duration-fast)',
          height: profile === 'dean' ? '22px' : '26px',
          borderRadius: profile === 'dean' ? 'var(--radius-control)' : 'var(--radius-round)',
        }}
      >
        <span style={{
          color: 'var(--bar-fg)', whiteSpace: 'pre',
          fontSize: profile === 'dean' ? 'var(--text-sm)' : 'var(--text-md)', fontWeight: profile === 'dean' ? 400 : 700,
          fontFamily: profile === 'dean' ? 'var(--font-mono)' : 'var(--font-ui)',
        }}>
          {label}
        </span>
      </button>

      <AnimatePresence>
        {open && <CalendarPopover date={currentTime} />}
      </AnimatePresence>
    </div>
  )
}
