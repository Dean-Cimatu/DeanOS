import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MobileStatusBar } from './MobileStatusBar'
import { MobileAppIcon } from './MobileAppIcon'
import { mobileApps, dockApps } from '../data/mobileAppRegistry'
import { useMobileStore } from '../store/mobileStore'
import { useWallpaper } from '../../lib/wallpaper'
import { useSettingsStore } from '../../store/settingsStore'
import { PixelIcon } from '../../components/os/PixelIcon'

export const MobileHomeScreen = () => {
  const wallpaperStyle = useWallpaper(useSettingsStore(s => s.wallpaper))
  const dockAppList = dockApps
    .map(id => mobileApps.find(a => a.id === id))
    .filter(Boolean) as typeof mobileApps

  const [showHint, setShowHint] = useState(() => !localStorage.getItem('drawerHintSeen'))

  useEffect(() => {
    if (showHint) {
      const id = setTimeout(() => {
        setShowHint(false)
        localStorage.setItem('drawerHintSeen', 'true')
      }, 3000)
      return () => clearTimeout(id)
    }
  }, [showHint])

  return (
    <div style={{
      position: 'fixed',
      top: 0, right: 0, bottom: 0, left: 0,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Wallpaper */}
      <div style={{
        position: 'absolute',
        top: 0, right: 0, bottom: 0, left: 0,
        zIndex: 0,
        ...wallpaperStyle,
      }} />

      {/* Top scrim — keeps iOS status bar text (time, battery, signal) legible
          over the wallpaper gradient. Fades to transparent after ~12% of height. */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '12%',
        zIndex: 1,
        background: 'linear-gradient(to bottom, color-mix(in srgb, var(--color-shadow) 45%, transparent) 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />

      {/* Status bar spacer */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <MobileStatusBar />
      </div>

      {/* App icon grid — compresses in on mount, icons stagger upward */}
      <div style={{
        position: 'relative', zIndex: 10,
        flex: 1, overflowY: 'auto',
        padding: '16px 16px 8px 16px',
        touchAction: 'pan-y',
      }}>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            columnGap: 8, rowGap: 24,
            justifyItems: 'center',
          }}
        >
          {mobileApps.map((app, index) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 350,
                damping: 25,
                delay: Math.min(index, 10) * 0.04,
              }}
            >
              <MobileAppIcon
                {...app}
                onTap={() => useMobileStore.getState().openApp(app.id)}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Dock — leave 36px at bottom for the home indicator pill */}
      <div style={{ position: 'relative', zIndex: 10, margin: '0 16px 36px' }}>
        <div style={{
          background: 'color-mix(in srgb, var(--color-text) 10%, transparent)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: 'var(--radius-window)',
          border: '1px solid color-mix(in srgb, var(--color-text) 15%, transparent)',
          padding: '12px 16px',
          display: 'flex', justifyContent: 'space-around', alignItems: 'center',
        }}>
          {dockAppList.map(app => (
            <MobileAppIcon
              key={app.id}
              {...app}
              size="large"
            />
          ))}
        </div>
      </div>

      {/* Drawer hint — shows once on first load */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            style={{
              position: 'fixed',
              bottom: 160, left: 0, right: 0,
              display: 'flex', justifyContent: 'center',
              zIndex: 99,
              pointerEvents: 'none',
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <span style={{
              color: 'var(--color-muted)',
              fontSize: 'var(--text-sm)',
              fontFamily: 'var(--font-ui)',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <PixelIcon name="up" /> Swipe up for all apps
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
