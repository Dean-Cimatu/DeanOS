import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSystemStore } from '../../../store/systemStore'
import { useProfile } from '../../../hooks/useProfile'
import { NerdGlyph } from '../Icon'
import { BATTERY_GLYPHS } from '../nerdGlyphs'


// Colour only when it means something: yellow is a warning, red is critical
function batteryColor(level: number) {
  if (level > 20) return 'var(--color-text)'
  if (level > 10) return 'var(--color-yellow)'
  return 'var(--color-red)'
}

// Drawn on the same 16px pixel grid as the icon set, with a fill that tracks the level
function BatteryIcon({ level, color }: { level: number; color: string }) {
  const fill = Math.round(10 * Math.max(0, Math.min(100, level)) / 100)
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden style={{ display: 'block' }}>
      <path d="M1 4h13v8H1zM2 5v6h11V5z" fill="var(--color-muted)" fillRule="evenodd" />
      <path d="M14 6h1v4h-1z" fill="var(--color-muted)" />
      {fill > 0 && <path d={`M3 6h${fill}v4h-${fill}z`} fill={color} />}
    </svg>
  )
}

function BatteryPopover({ level }: { level: number }) {
  const ref = useRef<HTMLDivElement>(null)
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
        position: 'absolute', top: 'var(--pop-top, calc(100% + 6px))', bottom: 'var(--pop-bottom, auto)', right: 0, width: '224px',
        backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '16px', boxShadow: 'var(--shadow-menu)', zIndex: 9999,
        fontFamily: 'var(--font-chrome)',
      }}
    >
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '12px' }}>Battery</div>
      <div style={{ height: '8px', borderRadius: 'var(--radius-control)', backgroundColor: 'var(--color-bg)', overflow: 'hidden', marginBottom: '10px' }}>
        <div style={{ height: '100%', width: `${level}%`, borderRadius: 'var(--radius-control)', backgroundColor: color, transition: 'width var(--duration-base) ease' }} />
      </div>
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)', marginBottom: '4px' }}>{level}%, plugged in</div>
      <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)' }}>About 6 hours remaining</div>
    </motion.div>
  )
}

export function BatteryWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const batteryLevel = useSystemStore(s => s.batteryLevel)
  const color = batteryColor(batteryLevel)
  const critical = batteryLevel <= 10
  const riced = useProfile() === 'dean'
  // Dean's bar shows the Nerd Font battery for the nearest 10%
  const glyph = BATTERY_GLYPHS[Math.round(Math.max(0, Math.min(100, batteryLevel)) / 10)]

  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={`Battery ${batteryLevel}%`}
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '3px 7px', borderRadius: 'var(--radius-control)', cursor: 'pointer', height: '30px',
          '--bg': open ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)', transition: 'background-color var(--duration-fast)',
        }}
      >
        <div style={critical ? { animation: 'battPulse 1s ease-in-out infinite' } : undefined}>
          {riced
            ? <span style={{ display: 'flex', color: batteryLevel > 20 ? 'var(--bar-icon, var(--bar-fg))' : color }}><NerdGlyph codepoint={glyph} /></span>
            : <BatteryIcon level={batteryLevel} color={color} />}
        </div>
        <span style={{ color: 'var(--bar-muted)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-chrome)' }}>
          {batteryLevel}%
        </span>
      </button>
      <AnimatePresence>
        {open && <BatteryPopover level={batteryLevel} />}
      </AnimatePresence>
      <style>{`@keyframes battPulse { 0%,100%{opacity:1} 50%{opacity:0.35} }`}</style>
    </div>
  )
}
