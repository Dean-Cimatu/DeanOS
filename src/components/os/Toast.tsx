import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { statusColor } from '../../styles/color'
import { PixelIcon } from './PixelIcon'

interface ToastProps {
  id: string
  type: string
  title: string
  message: string
  onDismiss: () => void
}

export default function Toast({ type, title, message, onDismiss }: ToastProps) {
  const accent = statusColor(type)

  useEffect(() => {
    const t = setTimeout(onDismiss, 7000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div role="status" style={{
      position: 'relative',
      width: '288px',
      backgroundColor: 'var(--color-surface)',
      border: '1px solid var(--color-raised)',
      borderLeft: `4px solid ${accent}`,
      borderRadius: 'var(--radius-window)',
      padding: '12px 14px',
      display: 'flex',
      gap: '10px',
      alignItems: 'flex-start',
      boxShadow: 'var(--shadow-menu)',
      overflow: 'hidden',
      fontFamily: 'var(--font-ui)',
    }}>
      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 600, margin: 0, fontFamily: 'var(--font-ui)' }}>
          {title}
        </p>
        <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', margin: '3px 0 0', fontFamily: 'var(--font-ui)' }}>
          {message}
        </p>
      </div>

      {/* Dismiss button */}
      <button type="button" aria-label="Dismiss" className="btn-reset hv-fg"
        onClick={onDismiss}
        style={{
          '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
          display: 'flex', flexShrink: 0,
        }}
      >
        <PixelIcon name="close" />
      </button>

      {/* Drain bar */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: 7, ease: 'linear' }}
        style={{
          position: 'absolute', bottom: 0, left: 0,
          height: '2px', backgroundColor: accent, opacity: 0.5,
        }}
      />
    </div>
  )
}
