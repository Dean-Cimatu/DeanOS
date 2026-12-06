import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useMobileStore } from '../store/mobileStore'
import { useWeather, describeCode } from '../../hooks/useWeather'
import { PixelIcon } from '../../components/os/PixelIcon'

export const MobileLockScreen = () => {
  const [now, setNow] = useState(new Date())
  const [unlocking, setUnlocking] = useState(false)
  const { data: weather, loading: weatherLoading } = useWeather()
  const [labelVisible, setLabelVisible] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const startY = useRef<number | null>(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const id = setTimeout(() => setLabelVisible(false), 3000)
    return () => clearTimeout(id)
  }, [])

  const handleUnlock = () => {
    if (unlocking) return
    setUnlocking(true)
    setTimeout(() => useMobileStore.getState().setPhase('home'), 400)
  }

  const onTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startY.current === null) return
    const delta = startY.current - e.changedTouches[0].clientY
    if (delta > 60) handleUnlock()
    startY.current = null
  }

  const onMouseDown = (e: React.MouseEvent) => {
    startY.current = e.clientY
    setIsDragging(true)
  }
  const onMouseUp = (e: React.MouseEvent) => {
    if (startY.current === null) return
    const delta = startY.current - e.clientY
    if (delta > 60) handleUnlock()
    startY.current = null
    setIsDragging(false)
  }

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <style>{`
        @keyframes aurora1 {
          0%, 100% { transform: translate(0%, 0%) scale(1); }
          50% { transform: translate(8%, -12%) scale(1.15); }
        }
        @keyframes aurora2 {
          0%, 100% { transform: translate(0%, 0%) scale(1); }
          50% { transform: translate(-10%, 8%) scale(1.2); }
        }
        @keyframes aurora3 {
          0%, 100% { transform: translate(0%, 0%) scale(1); }
          33% { transform: translate(6%, 10%) scale(1.1); }
          66% { transform: translate(-8%, -6%) scale(1.18); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.15; }
        }
      `}</style>

      <motion.div
        style={{
          position: 'fixed',
          top: 0, right: 0, bottom: 0, left: 0,
          zIndex: 9000,
          overflow: 'hidden',
          userSelect: 'none',
          touchAction: 'none',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        animate={{ y: unlocking ? -window.innerHeight : 0, opacity: unlocking ? 0 : 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
      >
        {/* Wallpaper */}
        <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, background: 'var(--color-bg)' }}>
          <div style={{
            position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.6,
            background: 'radial-gradient(ellipse 70% 60% at 30% 40%, color-mix(in srgb, var(--color-blue) 13%, transparent) 0%, transparent 70%)',
            animation: 'aurora1 12s ease-in-out infinite',
          }} />
          <div style={{
            position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.5,
            background: 'radial-gradient(ellipse 60% 70% at 75% 60%, color-mix(in srgb, var(--color-raised) 53%, transparent) 0%, color-mix(in srgb, var(--color-blue) 7%, transparent) 40%, transparent 70%)',
            animation: 'aurora2 16s ease-in-out infinite',
          }} />
          <div style={{
            position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.4,
            background: 'radial-gradient(ellipse 80% 50% at 50% 80%, color-mix(in srgb, var(--color-surface) 80%, transparent) 0%, color-mix(in srgb, var(--color-blue) 4%, transparent) 50%, transparent 75%)',
            animation: 'aurora3 20s ease-in-out infinite',
          }} />
        </div>

        {/* Overlay */}
        <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, background: 'color-mix(in srgb, var(--color-shadow) 25%, transparent)' }} />

        {/* Top scrim — iOS status bar legibility */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: '10%',
          background: 'linear-gradient(to bottom, color-mix(in srgb, var(--color-shadow) 50%, transparent) 0%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }} />

        {/* Time + Date */}
        <div style={{
          position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          paddingTop: '15vh',
        }}>
          <span style={{
            color: 'var(--color-text)',
            fontSize: 'var(--text-5xl)',
            fontWeight: 100,
            fontFamily: 'var(--font-ui)',
            letterSpacing: '-0.025em',
            lineHeight: 1,
          }}>
            {timeStr}
          </span>
          <span style={{
            color: 'color-mix(in srgb, var(--color-text) 70%, transparent)',
            fontSize: 'var(--text-xl)',
            marginTop: '8px',
            fontFamily: 'var(--font-ui)',
          }}>
            {dateStr}
          </span>

          {/* Weather row */}
          {weatherLoading && (
            <div style={{
              marginTop: 16,
              width: 128, height: 28,
              borderRadius: 'var(--radius-round)',
              background: 'color-mix(in srgb, var(--color-text) 10%, transparent)',
              animation: 'pulse 1.5s ease-in-out infinite',
            }} />
          )}
          {!weatherLoading && weather && (() => {
            const { label, icon } = describeCode(weather.current.code)
            return (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    marginTop: 16,
                  }}
                >
                  <PixelIcon name={icon} size={32} />
                  <span style={{
                    color: 'var(--color-text)', fontSize: 'var(--text-2xl)', fontWeight: 300,
                    fontFamily: 'var(--font-ui)',
                  }}>
                    {weather.current.temp}°C
                  </span>
                  <span style={{ color: 'color-mix(in srgb, var(--color-text) 30%, transparent)', fontSize: 'var(--text-xl)' }}>·</span>
                  <span style={{
                    color: 'color-mix(in srgb, var(--color-text) 70%, transparent)', fontSize: 'var(--text-lg)',
                    fontFamily: 'var(--font-ui)',
                  }}>
                    {label}
                  </span>
                </motion.div>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  style={{
                    color: 'color-mix(in srgb, var(--color-text) 40%, transparent)', fontSize: 'var(--text-sm)',
                    fontFamily: 'var(--font-ui)',
                    marginTop: 4,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><PixelIcon name="pin" /> London, UK</span>
                </motion.span>
              </>
            )
          })()}
        </div>

        {/* Bottom: chevron + label */}
        <div style={{
          position: 'absolute',
          bottom: 48,
          left: 0, right: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity }}
            style={{ color: 'color-mix(in srgb, var(--color-text) 60%, transparent)', fontSize: 'var(--text-2xl)' }}
          >
            ↑
          </motion.div>
          <motion.span
            style={{
              color: 'color-mix(in srgb, var(--color-text) 50%, transparent)',
              fontSize: 'var(--text-md)',
              marginTop: '8px',
              fontFamily: 'var(--font-ui)',
            }}
            animate={{ opacity: labelVisible ? 1 : 0 }}
            transition={{ duration: 0.6 }}
          >
            Swipe up to unlock
          </motion.span>
        </div>
      </motion.div>
    </>
  )
}
