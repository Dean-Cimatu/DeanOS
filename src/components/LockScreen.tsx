import { useEffect, useState, type ReactNode } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useSystemStore } from '../store/systemStore'
import { playErrorPing, playStartupChime } from '../lib/sounds'
import { useWallpaper } from '../lib/wallpaper'
import { useSettingsStore } from '../store/settingsStore'
import { AppIcon } from './os/AppIcon'
import { Icon } from './os/Icon'

const PASSWORD = 'password'

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

export default function LockScreen() {
  const wallpaperStyle = useWallpaper(useSettingsStore(s => s.wallpaper))
  const { unlock, logout, shutdown, restart } = useSystemStore()
  // Guests have no password, so their lock screen just unlocks
  const isGuest = useSystemStore(s => s.profile) === 'guest'

  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  // The hint only appears once a password has been wrong
  const [attempts, setAttempts] = useState(0)

  const now = useClock()
  const formControls = useAnimation()

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    formControls.start({ opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22, delay: 0.1 } })
  }, [])

  const handleUnlock = async () => {
    if (password === PASSWORD) {
      playStartupChime()
      await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.25 } })
      unlock()
    } else {
      playErrorPing()
      setAttempts(a => a + 1)
      setError(true)
      await formControls.start({ x: [-10, 10, -6, 6, -2, 2, 0], transition: { duration: 0.4 } })
      formControls.set({ x: 0 })
      setTimeout(() => setError(false), 3500)
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        ...wallpaperStyle,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'var(--font-ui)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Top bar: logo and lock state */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--color-blue)' }}>DeanOS</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>
          <Icon name="lock" /> Locked
        </span>
      </div>

      {/* Clock */}
      <div style={{ textAlign: 'center', marginTop: 'auto', paddingTop: '80px', zIndex: 1 }}>
        <div style={{ fontSize: 'var(--text-6xl)', fontWeight: 300, color: 'var(--color-text)', lineHeight: 1 }}>
          {timeStr}
        </div>
        <div style={{ fontSize: 'var(--text-xl)', color: 'var(--color-muted)', marginTop: '10px' }}>
          {dateStr}
        </div>
      </div>

      {/* Unlock form */}
      <motion.div
        animate={formControls}
        initial={{ opacity: 0, y: 20 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          marginTop: '48px', marginBottom: 'auto',
          zIndex: 1, width: '320px', maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <div style={{ marginBottom: '12px' }}>
          <AppIcon iconId="about" size={64} />
        </div>
        <h1 style={{ margin: '0 0 20px', color: 'var(--color-text)', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
          {isGuest ? 'Guest' : 'Dean Cimatu'}
        </h1>

        {isGuest ? (
          <button
            type="button"
            autoFocus
            onClick={unlock}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'var(--color-blue)', '--bg-hover': 'color-mix(in srgb, var(--color-blue), var(--color-text) 15%)',
              color: 'var(--color-bg)', fontWeight: 600, fontSize: 'var(--text-md)',
              padding: '10px 28px', borderRadius: 'var(--radius-control)',
            }}
          >
            Unlock
          </button>
        ) : (<>

        <div className="field" style={{
          width: '100%',
          display: 'flex', alignItems: 'center',
          backgroundColor: 'var(--color-surface)',
          border: `1px solid ${error ? 'var(--color-red)' : 'var(--color-raised)'}`,
          borderRadius: 'var(--radius-control)',
          marginBottom: '8px',
        }}>
          <span style={{ padding: '0 10px 0 12px', color: 'var(--color-muted)', display: 'flex' }}>
            <Icon name="lock" />
          </span>
          <input
            type="password"
            placeholder="Password"
            aria-label="Password"
            aria-describedby={attempts > 0 ? 'lock-hint' : undefined}
            aria-invalid={error}
            autoFocus
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleUnlock() }}
            style={{
              flex: 1, minWidth: 0, background: 'transparent', border: 'none',
              padding: '12px 0', color: 'var(--color-text)',
              fontSize: 'var(--text-md)', fontFamily: 'var(--font-ui)', caretColor: 'var(--color-blue)',
            }}
          />
          <button
            type="button"
            aria-label="Unlock"
            onClick={handleUnlock}
            className="btn-reset hv-bg hv-fg"
            style={{
              '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
              '--fg': password.length > 0 ? 'var(--color-text)' : 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
              alignSelf: 'stretch', padding: '0 12px', display: 'flex', alignItems: 'center',
              borderRadius: '0 var(--radius-control) var(--radius-control) 0',
            }}
          >
            <Icon name="arrowRight" />
          </button>
        </div>

        {attempts > 0 && <div id="lock-hint" style={{ width: '100%', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
          Hint: the password is <span style={{ color: 'var(--color-text)' }}>password</span>
        </div>}
        <div role="status" style={{ width: '100%', minHeight: '20px', marginTop: '6px', fontSize: 'var(--text-sm)', color: 'var(--color-red)' }}>
          {error && 'Incorrect password.'}
        </div>
        </>)}

        <button
          type="button"
          onClick={() => logout()}
          className="btn-reset hv-fg hv-underline"
          style={{ '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', marginTop: '12px', fontSize: 'var(--text-sm)' }}
        >
          Switch user
        </button>
      </motion.div>

      {/* Bottom bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '44px', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
        padding: '0 12px', gap: '2px',
        borderTop: '1px solid var(--color-raised)',
        backgroundColor: 'var(--color-surface)',
      }}>
        <BottomBtn label="Restart" onClick={restart}><Icon name="refresh" /></BottomBtn>
        <BottomBtn label="Shut down" danger onClick={shutdown}><Icon name="power" /></BottomBtn>
      </div>
    </div>
  )
}

function BottomBtn({ children, label, danger = false, onClick }: {
  children: ReactNode; label: string; danger?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      className="btn-reset hv-bg hv-fg"
      title={label}
      onClick={onClick}
      style={{
        '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
        '--fg': 'var(--color-muted)', '--fg-hover': danger ? 'var(--color-red)' : 'var(--color-text)',
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: 'var(--radius-control)',
        fontSize: 'var(--text-sm)',
      }}
    >
      {children}{label}
    </button>
  )
}
