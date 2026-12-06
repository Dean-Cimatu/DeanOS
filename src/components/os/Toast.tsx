import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useSettingsStore } from '../../store/settingsStore'

interface ToastProps {
  id: string
  type: string
  title: string
  message: string
  onDismiss: () => void
}

export default function Toast({ title, message, onDismiss }: ToastProps) {
  const accent = useSettingsStore(s => s.accentColor)

  useEffect(() => {
    const t = setTimeout(onDismiss, 7000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      position: 'relative',
      width: '288px',
      backgroundColor: 'var(--color-raised)',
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
      {/* Colour dot */}
      <div style={{
        width: 8, height: 8, borderRadius: 'var(--radius-round)',
        backgroundColor: accent,
        flexShrink: 0, marginTop: 3,
      }} />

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
      <button
        onClick={onDismiss}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--color-muted)', fontSize: 'var(--text-md)', lineHeight: 1,
          padding: '0 2px', flexShrink: 0,
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-muted)')}
      >
        ×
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
