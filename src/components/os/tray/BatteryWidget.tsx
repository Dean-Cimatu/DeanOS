import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSystemStore } from '../../../store/systemStore'
import { useClickOutside } from '../../../hooks/useClickOutside'


function batteryColor(level: number) {
  if (level > 60) return 'var(--color-green)'
  if (level > 30) return 'var(--color-text)'
  if (level > 10) return 'var(--color-yellow)'
  return 'var(--color-red)'
}

function BatteryIcon({ level, color }: { level: number; color: string }) {
  const fill = Math.round(13 * Math.max(0, Math.min(100, level)) / 100)
  return (
    <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
      <rect x="0.5" y="0.5" width="16" height="11" rx="2" stroke={color} strokeWidth="1" />
      <rect x="17" y="4" width="2.5" height="4" rx="1" fill={color} />
      {fill > 0 && <rect x="2" y="2" width={fill} height="8" rx="1" fill={color} />}
    </svg>
  )
}

function BatteryPopover({ level, onClose }: { level: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref as React.RefObject<HTMLElement>, onClose)
  const color = batteryColor(level)
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', bottom: '44px', right: 0, width: '224px',
        backgroundColor: 'var(--color-raised)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '16px', boxShadow: 'var(--shadow-window)', zIndex: 9999,
        fontFamily: 'var(--font-mono)',
      }}
    >
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '12px' }}>Battery</div>
      <div style={{ height: '8px', borderRadius: 'var(--radius-control)', backgroundColor: 'var(--color-bg)', overflow: 'hidden', marginBottom: '10px' }}>
        <div style={{ height: '100%', width: `${level}%`, borderRadius: 'var(--radius-control)', backgroundColor: color, transition: 'width var(--duration-base) ease' }} />
      </div>
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)', marginBottom: '4px' }}>{level}% — Plugged in</div>
      <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)' }}>About 6 hours remaining</div>
    </motion.div>
  )
}

export function BatteryWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const batteryLevel = useSystemStore(s => s.batteryLevel)
  const [hovered, setHovered] = useState(false)
  const color = batteryColor(batteryLevel)
  const critical = batteryLevel <= 10

  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
      onClick={e => { e.stopPropagation(); onToggle() }}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '3px 7px', borderRadius: 'var(--radius-control)', cursor: 'pointer', height: '30px',
          backgroundColor: open || hovered ? 'var(--color-raised)' : 'transparent', transition: 'background-color var(--duration-fast)',
        }}
      >
        <div style={critical ? { animation: 'battPulse 1s ease-in-out infinite' } : undefined}>
          <BatteryIcon level={batteryLevel} color={color} />
        </div>
        <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
          {batteryLevel}%
        </span>
      </div>
      <AnimatePresence>
        {open && <BatteryPopover level={batteryLevel} onClose={onToggle} />}
      </AnimatePresence>
      <style>{`@keyframes battPulse { 0%,100%{opacity:1} 50%{opacity:0.35} }`}</style>
    </div>
  )
}
