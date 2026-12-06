import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClickOutside } from '../../../hooks/useClickOutside'
import { PixelIcon } from '../PixelIcon'

function WiFiIcon({ color = 'var(--color-text)' }: { color?: string }) {
  return (
    <span style={{ color, display: 'flex' }}>
      <PixelIcon name="wifi" />
    </span>
  )
}

function WiFiPopover({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref as React.RefObject<HTMLElement>, onClose)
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
        backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '16px', boxShadow: 'var(--shadow-menu)', zIndex: 9999,
        fontFamily: 'var(--font-ui)',
      }}
    >
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '12px' }}>Network</div>

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <div style={{ width: 8, height: 8, borderRadius: 'var(--radius-round)', backgroundColor: 'var(--color-green)', flexShrink: 0 }} />
        <span style={{ color: 'var(--color-green)', fontSize: 'var(--text-sm)' }}>Connected</span>
      </div>

      {/* SSID */}
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '6px' }}>DeanOS-Net</div>

      {/* Signal bars visual */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', marginBottom: '10px' }}>
        {[4, 7, 10, 13].map((h, i) => (
          <div key={i} style={{ width: 5, height: h, backgroundColor: 'var(--color-blue)', borderRadius: 'var(--radius-control)' }} />
        ))}
      </div>

      {/* IP */}
      <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginBottom: '14px' }}>192.168.1.1</div>

      {/* Forget */}
      <button className="hv-fg"
        style={{
      '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-red)', background: 'none', border: 'none', fontSize: 'var(--text-xs)', cursor: 'pointer', fontFamily: 'var(--font-ui)', padding: 0 }}
      >
        Forget Network
      </button>
    </motion.div>
  )
}

export function WiFiWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label="Wi-Fi"
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          display: 'flex', alignItems: 'center', padding: '3px 7px', borderRadius: 'var(--radius-control)',
          cursor: 'pointer', height: '30px',
          '--bg': open ? 'var(--color-raised)' : 'transparent', '--bg-hover': 'var(--color-raised)', transition: 'background-color var(--duration-fast)',
        }}
      >
        <WiFiIcon />
      </button>
      <AnimatePresence>
        {open && <WiFiPopover onClose={onToggle} />}
      </AnimatePresence>
    </div>
  )
}
