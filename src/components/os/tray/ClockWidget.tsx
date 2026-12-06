import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useSystemStore } from '../../../store/systemStore'
import { CalendarPopover } from './CalendarPopover'

export function ClockWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const currentTime = useSystemStore((state) => state.currentTime)
  const [hovered, setHovered] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Drive the store clock from here
  useEffect(() => {
    const interval = setInterval(() => {
      useSystemStore.getState().tickClock()
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const timeStr = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = currentTime.toLocaleDateString([], { weekday: 'short', day: '2-digit' })

  const handleClose = useCallback(() => onToggle(), [onToggle])

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative' }}
      onClick={(e) => { e.stopPropagation(); onToggle() }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          padding: '2px 8px',
          borderLeft: '1px solid var(--color-raised)',
          marginLeft: '4px',
          borderRadius: 'var(--radius-control)',
          backgroundColor: open || hovered ? 'var(--color-raised)' : 'transparent',
          cursor: 'pointer',
          transition: 'background-color var(--duration-fast)',
          height: '30px',
          justifyContent: 'center',
        }}
      >
        <span style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-mono)', fontWeight: 500, lineHeight: 1.2 }}>
          {timeStr}
        </span>
        <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', lineHeight: 1.2 }}>
          {dateStr}
        </span>
      </div>

      <AnimatePresence>
        {open && <CalendarPopover date={currentTime} onClose={handleClose} />}
      </AnimatePresence>
    </div>
  )
}
