import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSystemStore } from '../../../store/systemStore'
import { Icon } from '../Icon'

function VolumeIcon({ volume, muted, color = 'var(--color-text)' }: { volume: number; muted: boolean; color?: string }) {
  return (
    <span style={{ color, display: 'flex' }}>
      <Icon name={muted || volume === 0 ? 'mute' : 'volume'} />
    </span>
  )
}

function VolumePopover() {
  const ref = useRef<HTMLDivElement>(null)
  const volume = useSystemStore(s => s.volume)
  const isMuted = useSystemStore(s => s.isMuted)
  const setVolume = useSystemStore(s => s.setVolume)
  const toggleMute = useSystemStore(s => s.toggleMute)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', top: 'var(--pop-top, calc(100% + 6px))', bottom: 'var(--pop-bottom, auto)', right: 0, width: '200px',
        backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '16px', boxShadow: 'var(--shadow-menu)', zIndex: 9999,
        fontFamily: 'var(--font-chrome)',
      }}
    >
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '14px' }}>Volume</div>

      {/* Volume display */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <VolumeIcon volume={volume} muted={isMuted} />
        <span style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)', minWidth: '32px' }}>{isMuted ? 'Muted' : `${volume}%`}</span>
      </div>

      {/* Slider */}
      <input
        type="range" min={0} max={100} value={isMuted ? 0 : volume}
        onChange={e => { if (isMuted) toggleMute(); setVolume(Number(e.target.value)) }}
        style={{ width: '100%', accentColor: 'var(--color-blue)', marginBottom: '12px', cursor: 'pointer' }}
      />

      {/* Mute toggle */}
      <button
        onClick={toggleMute}
        className="hv-bd"
        style={{
          '--bd': 'var(--color-raised)', '--bd-hover': isMuted ? 'var(--color-raised)' : 'var(--color-blue)',
          width: '100%', padding: '6px', borderRadius: 'var(--radius-window)', borderWidth: '1px', borderStyle: 'solid',
          backgroundColor: isMuted ? 'color-mix(in srgb, var(--color-blue) 13%, transparent)' : 'transparent',
          color: isMuted ? 'var(--color-blue)' : 'var(--color-muted)', fontSize: 'var(--text-xs)', cursor: 'pointer',
          fontFamily: 'var(--font-chrome)', transition: 'all var(--duration-fast)',
        }}
      >
        {isMuted ? 'Unmute' : 'Mute'}
      </button>
    </motion.div>
  )
}

export function VolumeWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const volume = useSystemStore(s => s.volume)
  const isMuted = useSystemStore(s => s.isMuted)
  const setVolume = useSystemStore(s => s.setVolume)

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 5 : -5
    setVolume(Math.max(0, Math.min(100, volume + delta)))
  }

  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
      onWheel={handleWheel}
    >
      <button
        type="button"
        aria-label="Volume"
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          display: 'flex', alignItems: 'center', padding: '3px 7px', borderRadius: 'var(--radius-control)',
          cursor: 'pointer', height: '30px',
          '--bg': open ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)', transition: 'background-color var(--duration-fast)',
        }}
      >
        <VolumeIcon volume={volume} muted={isMuted} color="var(--bar-icon, var(--bar-fg))" />
      </button>
      <AnimatePresence>
        {open && <VolumePopover />}
      </AnimatePresence>
    </div>
  )
}
