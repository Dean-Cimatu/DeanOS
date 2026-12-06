import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMobileStore } from '../store/mobileStore'
import { mobileApps } from '../data/mobileAppRegistry'
import { AppIcon } from '../../components/os/AppIcon'

// ── Individual app card ──────────────────────────────────────────────────────

interface AppCardProps {
  appId: string
  index: number
}

const AppCard = ({ appId, index }: AppCardProps) => {
  const app = mobileApps.find(a => a.id === appId)
  const [gone, setGone] = useState(false)
  const [dragY, setDragY] = useState(0)
  const dragStart = useRef<number | null>(null)

  if (!app || gone) return null

  const dismiss = () => {
    setGone(true)
    useMobileStore.getState().removeRecentApp(appId)
  }

  const openThis = () => {
    useMobileStore.getState().openApp(appId)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStart.current = e.clientY
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current === null) return
    const delta = e.clientY - dragStart.current
    // Only allow upward drag
    if (delta < 0) setDragY(delta)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (dragStart.current === null) return
    const delta = e.clientY - dragStart.current
    dragStart.current = null

    if (delta < -80) {
      dismiss()
    } else if (Math.abs(delta) < 10) {
      openThis()
    } else {
      // Snap back
      setDragY(0)
    }
  }

  const onPointerCancel = (e: React.PointerEvent) => {
    e.stopPropagation()
    dragStart.current = null
    setDragY(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: dragY }}
      exit={{ opacity: 0, y: -120, transition: { duration: 0.22 } }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 300, damping: 26 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{
        position: 'relative',
        flexShrink: 0,
        width: '72vw',
        maxWidth: 320,
        height: '58vh',
        borderRadius: 'var(--radius-window)',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, var(--color-raised), var(--color-surface))',
        border: '1px solid var(--color-raised)',
        cursor: 'grab',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* App header bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 14px',
        borderBottom: '1px solid var(--color-raised)',
        flexShrink: 0,
        background: 'var(--color-surface)',
      }}>
        <AppIcon iconId={appId} size={28} />
        <span style={{
          color: 'var(--color-text)', fontSize: 'var(--text-md)', fontWeight: 600,
          fontFamily: 'var(--font-ui)',
          flex: 1,
        }}>
          {app.name}
        </span>
        <button
          onPointerDown={e => e.stopPropagation()}
          onPointerUp={e => { e.stopPropagation(); dismiss() }}
          style={{
            background: 'color-mix(in srgb, var(--color-text) 8%, transparent)', border: 'none',
            color: 'var(--color-muted)', fontSize: 'var(--text-lg)', lineHeight: 1,
            width: 26, height: 26, borderRadius: 'var(--radius-window)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          ×
        </button>
      </div>

      {/* Preview area — large icon as placeholder */}
      <div style={{
        flex: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: 0.18,
      }}>
        <AppIcon iconId={appId} size={96} />
      </div>

      {/* Swipe-up hint */}
      <div style={{
        position: 'absolute',
        bottom: 10, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        <span style={{
          color: 'color-mix(in srgb, var(--color-text) 20%, transparent)', fontSize: 'var(--text-xs)',
          fontFamily: 'var(--font-ui)',
        }}>
          Swipe up to close
        </span>
      </div>
    </motion.div>
  )
}

// ── Switcher shell ───────────────────────────────────────────────────────────

export const MobileAppSwitcher = () => {
  const phase      = useMobileStore(s => s.phase)
  const recentApps = useMobileStore(s => s.recentApps)

  const clearAll = (e: React.PointerEvent) => {
    e.stopPropagation()
    useMobileStore.getState().clearRecentApps()
    useMobileStore.getState().goHome()
  }

  return (
    <AnimatePresence>
      {phase === 'switcher' && (
        <motion.div
          key="switcher"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onPointerUp={() => useMobileStore.getState().goHome()}
          style={{
            position: 'fixed',
            top: 0, right: 0, bottom: 0, left: 0,
            zIndex: 700,
            display: 'flex', flexDirection: 'column',
            background: 'color-mix(in srgb, var(--color-bg) 92%, transparent)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
          }}
        >
          {/* Header */}
          <div style={{
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 52px)',
            padding: 'calc(env(safe-area-inset-top, 0px) + 52px) 24px 16px',
            flexShrink: 0,
          }}>
            <span style={{
              color: 'var(--color-text)', fontSize: 'var(--text-2xl)', fontWeight: 700,
              fontFamily: 'var(--font-ui)',
            }}>
              Recent Apps
            </span>
          </div>

          {/* Cards */}
          {recentApps.length === 0 ? (
            <div style={{
              flex: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{
                color: 'var(--color-muted)', fontSize: 'var(--text-lg)',
                fontFamily: 'var(--font-ui)',
              }}>
                No recent apps
              </span>
            </div>
          ) : (
            <div
              onPointerDown={e => e.stopPropagation()}
              style={{
                flex: 1,
                overflowX: 'auto', overflowY: 'hidden',
                touchAction: 'pan-x',
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '8px 24px 8px',
                height: '100%',
                width: 'max-content',
              }}>
                <AnimatePresence>
                  {recentApps.map((appId, i) => (
                    <AppCard key={appId} appId={appId} index={i} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Close All */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 52px)',
            paddingTop: 20,
            flexShrink: 0,
          }}>
            <button
              onPointerDown={e => e.stopPropagation()}
              onPointerUp={clearAll}
              style={{
                background: 'none',
                border: '1px solid color-mix(in srgb, var(--color-red) 40%, transparent)',
                borderRadius: 'var(--radius-round)',
                color: 'var(--color-red)', fontSize: 'var(--text-md)',
                fontFamily: 'var(--font-ui)',
                padding: '8px 28px',
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              Close All
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
