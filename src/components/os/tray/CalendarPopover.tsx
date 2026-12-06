import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useClickOutside } from '../../../hooks/useClickOutside'
import { PixelIcon } from '../PixelIcon'

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

interface CalendarPopoverProps {
  date: Date
  onClose: () => void
}

export function CalendarPopover({ date, onClose }: CalendarPopoverProps) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref as React.RefObject<HTMLElement>, onClose)

  // Which month is on show, as an offset from the current one
  const [offset, setOffset] = useState(0)
  const view = new Date(date.getFullYear(), date.getMonth() + offset, 1)
  const year = view.getFullYear()
  const month = view.getMonth()
  // Only highlight today when the current month is on show
  const today = offset === 0 ? date.getDate() : -1

  const monthName = view.toLocaleString('default', { month: 'long' })

  // First weekday of the month (0 = Sun)
  const firstDow = new Date(year, month, 1).getDay()
  // Days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Build flat array: leading nulls + day numbers
  const cells: (number | null)[] = [
    ...Array<null>(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  // Pad to full rows of 7
  while (cells.length % 7 !== 0) cells.push(null)

  const rows: (number | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        bottom: '44px',
        right: 0,
        width: '256px',
        backgroundColor: 'var(--color-raised)',
        border: '1px solid var(--color-raised)',
        borderRadius: 'var(--radius-window)',
        padding: '16px',
        boxShadow: 'var(--shadow-window)',
        zIndex: 9999,
        fontFamily: 'var(--font-mono)',
      }}
    >
      {/* Digital clock */}
      <div style={{ textAlign: 'center', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--color-raised)' }}>
        <span style={{ color: 'var(--color-blue)', fontSize: 'var(--text-2xl)', fontWeight: 700, letterSpacing: '0.05em' }}>
          {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
        </span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <button className="hv-fg"
          style={{
      '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-md)', padding: '2px 6px', borderRadius: 'var(--radius-control)' }}
          aria-label="Previous month"
          onClick={() => setOffset(o => o - 1)}
        >
          <PixelIcon name="back" />
        </button>
        <span style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700 }}>
          {monthName} {year}
        </span>
        <button className="hv-fg"
          style={{
      '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-md)', padding: '2px 6px', borderRadius: 'var(--radius-control)' }}
          aria-label="Next month"
          onClick={() => setOffset(o => o + 1)}
        >
          <PixelIcon name="forward" />
        </button>
      </div>

      {/* Day labels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '4px' }}>
        {DAY_LABELS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-muted)', padding: '2px 0' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      {rows.map((row, ri) => (
        <div key={ri} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {row.map((day, ci) => {
            const isToday = day === today
            return (
              <div
                key={ci}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '28px',
                }}
              >
                {day !== null && (
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 'var(--radius-round)',
                      fontSize: 'var(--text-xs)',
                      backgroundColor: isToday ? 'var(--color-blue)' : 'transparent',
                      color: isToday ? 'var(--color-muted)' : 'var(--color-text)',
                      fontWeight: isToday ? 700 : 400,
                    }}
                  >
                    {day}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </motion.div>
  )
}
