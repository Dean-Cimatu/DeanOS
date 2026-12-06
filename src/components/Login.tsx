import { useEffect, useRef, useState } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useSystemStore } from '../store/systemStore'
import { unlockAudio, playErrorPing, playStartupChime } from '../lib/sounds'
import { type ReactNode } from 'react'

const PASSWORD = 'password'

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

// ── Icons ──────────────────────────────────────────────────────────────────────

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/>
      <polyline points="12 5 19 12 12 19"/>
    </svg>
  )
}

function PowerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
      <line x1="12" y1="2" x2="12" y2="12"/>
    </svg>
  )
}

function KeyboardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2"/>
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/>
    </svg>
  )
}

function A11yIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="7" r="2"/>
      <path d="M12 22V13M8 13l-2 4M16 13l2 4M8 10l4 3 4-3"/>
    </svg>
  )
}

// ── Bottom bar button ──────────────────────────────────────────────────────────

function BarBtn({ children, title, danger = false, onClick }: {
  children: ReactNode
  title: string
  danger?: boolean
  onClick?: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: 'var(--radius-window)', border: 'none',
        background: hov ? 'color-mix(in srgb, var(--color-text) 12%, transparent)' : 'transparent',
        color: hov && danger ? 'var(--color-red)' : hov ? 'var(--color-text)' : 'color-mix(in srgb, var(--color-text) 50%, transparent)',
        fontSize: 'var(--text-sm)', cursor: 'pointer', fontFamily: 'var(--font-ui)',
        transition: 'background var(--duration-fast), color var(--duration-fast)',
      }}
    >
      {children}
    </button>
  )
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function Login() {
  const { setLoggedIn, shutdown, restart } = useSystemStore()

  const [password, setPassword] = useState('')
  const [capsLock, setCapsLock] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [focused, setFocused] = useState(false)
  const [autoTyping, setAutoTyping] = useState(false)
  const autoTypingRef = useRef(false)

  const now = useClock()
  const formControls = useAnimation()

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    formControls.start({ opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 22, delay: 0.2 } })
  }, [])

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
        setTimeout(async () => {
          setLoggingIn(true)
          playStartupChime()
          await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.3 } })
          setLoggedIn(true)
        }, 400)
      }
    }

    // Brief pause before starting to type
    setTimeout(typeNext, 600)
  }

  const handleLogin = async () => {
    if (loggingIn || autoTypingRef.current) return
    if (password === PASSWORD) {
      setLoggingIn(true)
      playStartupChime()
      await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.3 } })
      setLoggedIn(true)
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

  return (
    <div
      onMouseDown={unlockAudio}
      onKeyDown={unlockAudio}
      style={{
        position: 'fixed', inset: 0,
        // Mint-like wallpaper: deep, atmospheric, slightly colourful
        background: [
          'radial-gradient(ellipse 130% 70% at 50% 110%, color-mix(in srgb, var(--color-raised) 55%, transparent) 0%, transparent 55%)',
          'radial-gradient(ellipse 90% 60% at 8% 30%, color-mix(in srgb, var(--color-raised) 20%, transparent) 0%, transparent 50%)',
          'radial-gradient(ellipse 70% 60% at 92% 18%, color-mix(in srgb, var(--color-blue) 15%, transparent) 0%, transparent 55%)',
          'linear-gradient(170deg, var(--color-shadow) 0%, var(--color-bg) 42%, var(--color-bg) 100%)',
        ].join(', '),
        display: 'flex', flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'var(--font-ui)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* ── Faint vignette ── */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, color-mix(in srgb, var(--color-shadow) 55%, transparent) 100%)',
      }} />

      {/* ── Top bar: clock (left) ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: '52px', zIndex: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '0 24px',
        }}
      >
        {/* Clock centred in bar */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 'var(--text-md)', fontWeight: 500, color: 'color-mix(in srgb, var(--color-text) 75%, transparent)',
            fontFamily: 'var(--font-ui)', letterSpacing: '0.04em',
          }}>
            {timeStr} &nbsp;·&nbsp; {dateStr}
          </div>
        </div>
      </motion.div>

      {/* ── Centre: floating login (no card border) ── */}
      <motion.div
        animate={formControls}
        initial={{ opacity: 0, y: 24 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          flex: 1, justifyContent: 'center',
          zIndex: 1, width: '320px',
        }}
      >
        {/* Avatar */}
        <div style={{
          width: 96, height: 96, borderRadius: 'var(--radius-round)',
          background: 'linear-gradient(145deg, var(--color-blue) 0%, var(--color-blue) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'white',
          fontFamily: 'var(--font-mono)',
          boxShadow: '0 4px 32px color-mix(in srgb, var(--color-shadow) 50%, transparent), 0 0 0 3px color-mix(in srgb, var(--color-text) 10%, transparent)',
          marginBottom: '18px',
        }}>
          DC
        </div>

        {/* Name */}
        <div style={{
          fontSize: 'var(--text-xl)', fontWeight: 400, color: 'color-mix(in srgb, var(--color-text) 92%, transparent)',
          letterSpacing: '0.01em', marginBottom: '4px',
        }}>
          Dean Cimatu
        </div>
        <div style={{
          fontSize: 'var(--text-base)', color: 'color-mix(in srgb, var(--color-text) 35%, transparent)',
          fontFamily: 'var(--font-mono)', marginBottom: '28px',
        }}>
          dean
        </div>

        {/* Password row — lock icon | input | arrow button */}
        <div style={{
          width: '100%', position: 'relative',
          display: 'flex', alignItems: 'center',
          backgroundColor: 'color-mix(in srgb, var(--color-text) 10%, transparent)',
          border: `1px solid ${error ? 'color-mix(in srgb, var(--color-red) 70%, transparent)' : focused ? 'color-mix(in srgb, var(--color-text) 45%, transparent)' : 'color-mix(in srgb, var(--color-text) 18%, transparent)'}`,
          borderRadius: 'var(--radius-window)',
          backdropFilter: 'blur(12px)',
          transition: 'border-color var(--duration-fast)',
          marginBottom: '10px',
        }}>
          {/* Lock icon */}
          <span style={{
            padding: '0 12px', color: 'color-mix(in srgb, var(--color-text) 35%, transparent)',
            display: 'flex', alignItems: 'center', flexShrink: 0,
          }}>
            <LockIcon />
          </span>

          <input
            type="password"
            placeholder="Password"
            autoFocus
            readOnly={autoTyping}
            value={password}
            onChange={e => { if (!autoTyping) setPassword(e.target.value) }}
            onKeyDown={e => {
              if (autoTyping) return
              setCapsLock(e.getModifierState('CapsLock'))
              if (e.key === 'Enter') handleLogin()
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              padding: '13px 0',
              color: autoTyping ? 'color-mix(in srgb, var(--color-blue) 85%, transparent)' : 'color-mix(in srgb, var(--color-text) 92%, transparent)',
              fontSize: 'var(--text-lg)',
              fontFamily: 'var(--font-ui)',
              caretColor: 'var(--color-blue)',
              cursor: autoTyping ? 'default' : 'text',
            }}
          />

          {/* Submit arrow */}
          <button
            onClick={handleLogin}
            style={{
              padding: '0 14px', background: 'none', border: 'none', cursor: 'pointer',
              color: password.length > 0 ? 'color-mix(in srgb, var(--color-text) 85%, transparent)' : 'color-mix(in srgb, var(--color-text) 20%, transparent)',
              display: 'flex', alignItems: 'center', flexShrink: 0,
              transition: 'color var(--duration-fast)',
            }}
            onMouseEnter={e => { if (password.length > 0) e.currentTarget.style.color = 'var(--color-blue)' }}
            onMouseLeave={e => { e.currentTarget.style.color = password.length > 0 ? 'color-mix(in srgb, var(--color-text) 85%, transparent)' : 'color-mix(in srgb, var(--color-text) 20%, transparent)' }}
          >
            <ArrowIcon />
          </button>
        </div>

        {/* Caps lock + error */}
        <div style={{ width: '100%', minHeight: '20px', textAlign: 'center' }}>
          {!autoTyping && capsLock && (
            <div style={{ color: 'var(--color-yellow)', fontSize: 'var(--text-sm)' }}>
              Caps Lock is on
            </div>
          )}
          {autoTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ color: 'color-mix(in srgb, var(--color-blue) 70%, transparent)', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-mono)' }}>
                entering password automatically…
              </div>
            </motion.div>
          )}
          {!autoTyping && error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ color: 'color-mix(in srgb, var(--color-red) 90%, transparent)', fontSize: 'var(--text-sm)' }}>
                Incorrect password
                {attempts >= 1 && (
                  <span style={{ color: 'color-mix(in srgb, var(--color-text) 30%, transparent)' }}>
                    {' — '}hint: <span style={{ color: 'var(--color-blue)', fontFamily: 'var(--font-mono)' }}>password</span>
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ── Bottom action bar (Mint Slick Greeter style) ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.3 }}
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: '48px', zIndex: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 12px',
          borderTop: '1px solid color-mix(in srgb, var(--color-text) 6%, transparent)',
          backgroundColor: 'color-mix(in srgb, var(--color-shadow) 35%, transparent)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Left: session / keyboard / accessibility */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <BarBtn title="Session">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            DeanOS
          </BarBtn>
          <BarBtn title="Keyboard layout">
            <KeyboardIcon />
            EN
          </BarBtn>
          <BarBtn title="Accessibility">
            <A11yIcon />
          </BarBtn>
        </div>

        {/* Centre: hostname */}
        <span style={{ color: 'color-mix(in srgb, var(--color-text) 18%, transparent)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
          deanos-pc
        </span>

        {/* Right: power buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <BarBtn title="Suspend" onClick={() => {}}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
            Suspend
          </BarBtn>
          <BarBtn title="Restart" onClick={restart}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
            </svg>
            Restart
          </BarBtn>
          <BarBtn title="Shut Down" danger onClick={shutdown}>
            <PowerIcon />
            Shut Down
          </BarBtn>
        </div>
      </motion.div>
    </div>
  )
}
