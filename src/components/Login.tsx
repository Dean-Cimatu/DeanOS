import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useSystemStore } from '../store/systemStore'
import { unlockAudio, playErrorPing, playStartupChime } from '../lib/sounds'
import { useWallpaper } from '../lib/wallpaper'
import { useSettingsStore } from '../store/settingsStore'
import { AppIcon } from './os/AppIcon'
import { PixelIcon } from './os/PixelIcon'

const PASSWORD = 'password'

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

function BarBtn({ children, title, danger = false, onClick }: {
  children: ReactNode
  title: string
  danger?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="btn-reset hv-bg hv-fg"
      title={title}
      onClick={onClick}
      style={{
        '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
        '--fg': 'var(--color-muted)', '--fg-hover': danger ? 'var(--color-red)' : 'var(--color-text)',
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: 'var(--radius-control)',
        fontSize: 'var(--text-sm)',
      }}
    >
      {children}
    </button>
  )
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function Login() {
  const wallpaperStyle = useWallpaper(useSettingsStore(s => s.wallpaper))
  const { setLoggedIn, shutdown, restart } = useSystemStore()

  const [password, setPassword] = useState('')
  const [capsLock, setCapsLock] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [autoTyping, setAutoTyping] = useState(false)
  const autoTypingRef = useRef(false)

  const now = useClock()
  const formControls = useAnimation()

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    formControls.start({ opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 22, delay: 0.2 } })
  }, [])

  const enter = async () => {
    setLoggingIn(true)
    playStartupChime()
    await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.3 } })
    setLoggedIn(true)
  }

  const startAutoType = () => {
    autoTypingRef.current = true
    setAutoTyping(true)
    setError(false)
    setPassword('')

    let i = 0
    const typeNext = () => {
      if (i < PASSWORD.length) {
        setPassword(PASSWORD.slice(0, i + 1))
        i++
        setTimeout(typeNext, 120)
      } else {
        // Small pause after last char, then submit
        setTimeout(enter, 400)
      }
    }

    // Brief pause before starting to type
    setTimeout(typeNext, 600)
  }

  const handleLogin = async () => {
    if (loggingIn || autoTypingRef.current) return
    if (password === PASSWORD) {
      await enter()
    } else {
      playErrorPing()
      const newAttempts = attempts + 1
      setAttempts(newAttempts)
      setError(true)
      await formControls.start({ x: [-10, 10, -6, 6, -2, 2, 0], transition: { duration: 0.4 } })
      formControls.set({ x: 0 })
      if (newAttempts >= 3) {
        setTimeout(() => startAutoType(), 800)
      } else {
        setTimeout(() => setError(false), 3500)
      }
    }
  }

  // A guest skips the password and lands on the same desktop
  const handleGuest = () => {
    if (loggingIn || autoTypingRef.current) return
    enter()
  }

  return (
    <div
      onMouseDown={unlockAudio}
      onKeyDown={unlockAudio}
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
      {/* ── Top bar: logo and clock ── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: '48px', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--color-blue)' }}>DeanOS</span>
        <span style={{ fontSize: 'var(--text-md)', color: 'var(--color-muted)' }}>{timeStr}, {dateStr}</span>
      </div>

      {/* ── Centre: the login form ── */}
      <motion.div
        animate={formControls}
        initial={{ opacity: 0, y: 24 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          flex: 1, justifyContent: 'center',
          zIndex: 1, width: '440px', maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <AppIcon iconId="about" size={96} />
        </div>
        <h1 style={{ margin: '0 0 4px', fontSize: 'var(--text-2xl)', fontWeight: 600, color: 'var(--color-text)' }}>
          Dean Cimatu
        </h1>
        <div style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', marginBottom: '28px' }}>
          dean
        </div>

        {/* Password field and guest button, side by side */}
        <div style={{ width: '100%', display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <div className="field" style={{
            flex: 1, minWidth: 0,
            display: 'flex', alignItems: 'center',
            backgroundColor: 'var(--color-surface)',
            border: `1px solid ${error ? 'var(--color-red)' : 'var(--color-raised)'}`,
            borderRadius: 'var(--radius-control)',
          }}>
            <span style={{ padding: '0 10px 0 12px', color: 'var(--color-muted)', display: 'flex' }}>
              <PixelIcon name="lock" />
            </span>
            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              aria-describedby="login-hint"
              aria-invalid={error}
              autoFocus
              readOnly={autoTyping}
              value={password}
              onChange={e => { if (!autoTyping) setPassword(e.target.value) }}
              onKeyDown={e => {
                if (autoTyping) return
                setCapsLock(e.getModifierState('CapsLock'))
                if (e.key === 'Enter') handleLogin()
              }}
              style={{
                flex: 1, minWidth: 0,
                background: 'transparent', border: 'none',
                padding: '12px 0',
                color: 'var(--color-text)',
                fontSize: 'var(--text-lg)', fontFamily: 'var(--font-ui)',
                caretColor: 'var(--color-blue)',
                cursor: autoTyping ? 'default' : 'text',
              }}
            />
            <button
              type="button"
              aria-label="Log in"
              onClick={handleLogin}
              className="btn-reset hv-bg hv-fg"
              style={{
                '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
                '--fg': password.length > 0 ? 'var(--color-text)' : 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
                alignSelf: 'stretch', padding: '0 12px', display: 'flex', alignItems: 'center',
                borderRadius: '0 var(--radius-control) var(--radius-control) 0',
              }}
            >
              <PixelIcon name="arrowRight" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleGuest}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'var(--color-raised)', '--bg-hover': 'var(--color-surface)',
              border: '1px solid var(--color-raised)',
              padding: '0 14px', borderRadius: 'var(--radius-control)',
              color: 'var(--color-text)', fontSize: 'var(--text-base)', whiteSpace: 'nowrap',
            }}
          >
            Continue as guest
          </button>
        </div>

        {/* The hint is always on show; errors and status appear on the line below */}
        <div id="login-hint" style={{ width: '100%', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
          Hint: the password is <span style={{ color: 'var(--color-text)' }}>password</span>
        </div>
        <div role="status" style={{ width: '100%', minHeight: '20px', marginTop: '6px', fontSize: 'var(--text-sm)' }}>
          {!autoTyping && error && <span style={{ color: 'var(--color-red)' }}>Incorrect password.</span>}
          {!autoTyping && !error && capsLock && <span style={{ color: 'var(--color-yellow)' }}>Caps Lock is on.</span>}
          {autoTyping && <span style={{ color: 'var(--color-muted)' }}>Typing the password for you…</span>}
        </div>
      </motion.div>

      {/* ── Bottom bar ── */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '44px', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 12px',
        borderTop: '1px solid var(--color-raised)',
        backgroundColor: 'var(--color-surface)',
        fontSize: 'var(--text-sm)', color: 'var(--color-muted)',
      }}>
        <div style={{ display: 'flex', gap: '16px', padding: '0 8px' }}>
          <span>Session: DeanOS</span>
          <span>Keyboard: EN</span>
        </div>
        <span>deanos-pc</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <BarBtn title="Restart" onClick={restart}>
            <PixelIcon name="refresh" />
            Restart
          </BarBtn>
          <BarBtn title="Shut down" danger onClick={shutdown}>
            <PixelIcon name="power" />
            Shut down
          </BarBtn>
        </div>
      </div>
    </div>
  )
}
