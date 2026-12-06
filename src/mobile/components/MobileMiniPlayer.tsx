import { motion, AnimatePresence } from 'framer-motion'
import { useMobileStore } from '../store/mobileStore'
import { PixelIcon } from '../../components/os/PixelIcon'

const Waveform = () => (
  <div style={{
    display: 'flex', alignItems: 'flex-end', gap: 2,
    height: 16, flexShrink: 0,
  }}>
    {[0, 1, 2, 3].map(i => (
      <motion.div
        key={i}
        style={{
          width: 3, borderRadius: 'var(--radius-round)',
          background: 'var(--color-blue)',
          originY: 1,
        }}
        animate={{ height: ['4px', '14px', '4px'] }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          delay: i * 0.15,
          ease: 'easeInOut',
        }}
      />
    ))}
  </div>
)

export const MobileMiniPlayer = () => {
  const musicActive    = useMobileStore(s => s.musicActive)
  const musicPlaying   = useMobileStore(s => s.musicPlaying)
  const phase          = useMobileStore(s => s.phase)
  const togglePlaying  = useMobileStore(s => s.toggleMusicPlaying)
  const openApp        = useMobileStore(s => s.openApp)

  const visible = musicActive && phase !== 'boot' && phase !== 'lock' && phase !== 'app'

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mini-player"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          style={{
            position: 'fixed',
            left: 12, right: 12,
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 56px)',
            zIndex: 550,
          }}
        >
          <motion.div
            whileTap={{ scale: 0.97 }}
            onPointerUp={() => openApp('music')}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px',
              borderRadius: 'var(--radius-window)',
              background: 'color-mix(in srgb, var(--color-raised) 92%, transparent)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid color-mix(in srgb, var(--color-raised) 80%, transparent)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-menu)',
            }}
          >
            {/* Album art */}
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-window)', flexShrink: 0,
              background: 'linear-gradient(135deg, color-mix(in srgb, var(--color-blue) 30%, transparent), var(--color-raised))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <PixelIcon name="music" size={32} />
            </div>

            {/* Track info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 600, lineHeight: 1.2,
                fontFamily: 'var(--font-ui)',
                margin: 0,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                Dean's Playlist
              </p>
              <p style={{
                color: 'var(--color-muted)', fontSize: 'var(--text-xs)',
                fontFamily: 'var(--font-ui)',
                margin: '2px 0 0',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                Tap to open Spotify
              </p>
            </div>

            {/* Waveform — only when playing */}
            <AnimatePresence>
              {musicPlaying && <Waveform />}
            </AnimatePresence>

            {/* Play / pause */}
            <motion.button
              whileTap={{ scale: 0.82 }}
              onPointerUp={e => { e.stopPropagation(); togglePlaying() }}
              style={{
                width: 32, height: 32, flexShrink: 0,
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-text)', fontSize: 'var(--text-xl)',
                WebkitTapHighlightColor: 'transparent',
                padding: 0,
              }}
            >
              <PixelIcon name={musicPlaying ? 'pause' : 'play'} label={musicPlaying ? 'Pause' : 'Play'} />
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
