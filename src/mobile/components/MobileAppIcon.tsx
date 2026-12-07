import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppIcon } from '../../components/os/AppIcon'
import { useAppBadge } from '../hooks/useAppBadge'
import { useMobileStore } from '../store/mobileStore'

interface MobileAppIconProps {
  id: string
  name: string
  onTap?: () => void  // optional fallback; position-aware open takes priority
  size?: 'normal' | 'large'
}

export const MobileAppIcon = ({ id, name, onTap, size = 'normal' }: MobileAppIconProps) => {
  // Multiples of 16 keep the pixel icons crisp
  const iconPx = size === 'large' ? 64 : 48
  const touchFired = useRef(false)
  const iconRef = useRef<HTMLDivElement>(null)
  const [ripple, setRipple] = useState(false)
  const [flashing, setFlashing] = useState(false)
  const badgeCount = useAppBadge(id)

  const handleTap = () => {
    // Flash feedback
    setFlashing(true)
    setTimeout(() => setFlashing(false), 150)

    // Dock ripple
    if (size === 'large') {
      setRipple(true)
      setTimeout(() => setRipple(false), 400)
    }

    // Capture icon rect and open with position-aware animation
    if (iconRef.current) {
      const rect = iconRef.current.getBoundingClientRect()
      useMobileStore.getState().openAppFromIcon(id, {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      })
    } else {
      // Fallback: no position data
      if (onTap) onTap()
      else useMobileStore.getState().openApp(id)
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    touchFired.current = true
    handleTap()
    setTimeout(() => { touchFired.current = false }, 300)
  }

  const handleClick = () => {
    if (touchFired.current) return
    handleTap()
  }

  return (
    <button type="button" className="btn-reset"
      onTouchEnd={handleTouchEnd}
      onClick={handleClick}
      style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 6,
        userSelect: 'none', WebkitTapHighlightColor: 'transparent',
        cursor: 'pointer',
      }}
    >
      {/* Icon + badge wrapper — ref here for getBoundingClientRect */}
      <motion.div
        ref={iconRef}
        whileTap={{ scale: 0.82, boxShadow: '0 0 0 6px color-mix(in srgb, var(--color-blue) 15%, transparent)' }}
        transition={{ type: 'spring', stiffness: 600, damping: 20 }}
        animate={{
          backgroundColor: flashing
            ? 'color-mix(in srgb, var(--color-text) 25%, transparent)'
            : 'transparent',
        }}
        style={{
          flexShrink: 0,
          position: 'relative',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <AppIcon iconId={id} size={iconPx} />

        {/* Notification badge */}
        <AnimatePresence>
          {badgeCount > 0 && (
            <motion.div
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              exit={{ scale: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, times: [0, 0.6, 1] }}
              style={{
                position: 'absolute',
                top: -5, right: -5,
                minWidth: 18, height: 18,
                background: 'var(--color-red)',
                borderRadius: 'var(--radius-round)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '0 4px',
                border: '1.5px solid var(--color-bg)',
                zIndex: 10,
              }}
            >
              <span style={{
                color: 'var(--color-text)', fontSize: 'var(--text-xs)', fontWeight: 700, lineHeight: 1,
                fontFamily: 'var(--font-ui)',
              }}>
                {badgeCount > 99 ? '99+' : badgeCount}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dock ripple — only for large (dock) icons */}
        <AnimatePresence>
          {ripple && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0.6 }}
              animate={{ scale: 1.4, opacity: 0 }}
              exit={{}}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                top: 0, right: 0, bottom: 0, left: 0,
                borderRadius: 'var(--radius-control)',
                background: 'color-mix(in srgb, var(--color-blue) 20%, transparent)',
                pointerEvents: 'none',
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>

      <span style={{
        color: 'var(--color-text)', fontSize: 'var(--text-xs)',
        fontFamily: 'var(--font-ui)',
        textAlign: 'center', lineHeight: 1.25,
        maxWidth: 68, overflow: 'hidden',
        textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        textShadow: '0 1px 3px color-mix(in srgb, var(--color-shadow) 60%, transparent)',
      }}>
        {name}
      </span>
    </button>
  )
}
