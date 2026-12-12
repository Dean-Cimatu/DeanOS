import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { motion, useAnimation } from 'framer-motion'
import { useSystemStore, type Profile } from '../store/systemStore'
import { unlockAudio, playErrorPing, playStartupChime } from '../lib/sounds'
import { Icon } from './os/Icon'
import { useWallpaper } from '../lib/wallpaper'
import { useSettingsStore } from '../store/settingsStore'

const PASSWORD = 'password'

const USERS: { id: Profile; name: string; initials: string }[] = [
  { id: 'dean', name: 'Dean Cimatu', initials: 'DC' },
  { id: 'guest', name: 'Guest', initials: 'G' },
]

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

function Avatar({ initials, size, riced = false }: { initials: string; size: number; riced?: boolean }) {
  return (
    <span aria-hidden style={{
      // Round and soft for Guest; squared with an accent frame on the rice
      width: size, height: size, borderRadius: riced ? 'var(--radius-window)' : 'var(--radius-round)', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: riced ? 'var(--color-raised)' : 'color-mix(in srgb, var(--color-blue) 14%, var(--color-surface))',
      color: riced ? 'var(--win-border-active)' : 'var(--color-blue)',
      border: riced ? '2px solid var(--win-border-active)' : 'none',
      fontSize: size > 60 ? 'var(--text-2xl)' : 'var(--text-lg)', fontWeight: 600,
    }}>
      {initials}
    </span>
  )
}

// ── Component ──────────────────────────────────────────────────────────────────

/**
 * The login screen: pick a user. Hovering a user previews their whole
 * look, poured down the screen; clicking commits to it. Guest goes
 * straight in; Dean asks for the password (the hint appears after a
 * wrong attempt).
 */
export default function UserSelect() {
  const { login, shutdown, restart } = useSystemStore()

  const [picked, setPicked] = useState<Profile | null>(null)
  const [password, setPassword] = useState('')
  const [capsLock, setCapsLock] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [autoTyping, setAutoTyping] = useState(false)
  const autoTypingRef = useRef(false)
  const deanRef = useRef<HTMLButtonElement>(null)

  const now = useClock()
  const formControls = useAnimation()
  const wallpaperStyle = useWallpaper(useSettingsStore(s => s.wallpaper))
  // The look on show: whoever was hovered last. It stays when the pointer
  // leaves, so the screen never flickers back, and clicking keeps it.
  const [theme, setTheme] = useState<Profile>('guest')
  const riced = theme === 'dean'
  // Ignore the focus that autoFocus fires on mount; only a visitor's own
  // hover or Tab should change the look
  const ready = useRef(false)
  useEffect(() => { ready.current = true }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  // Focus follows the user on show. A pour can switch the look to the user
  // under the pointer (settle, below) without a mouseenter, which would leave
  // the focus ring and its hover colour on the other user.
  useEffect(() => {
    if (picked) return
    const active = document.activeElement as HTMLElement | null
    if (active && active !== document.body && !active.dataset.user) return
    const row = document.querySelector<HTMLElement>(`[data-user="${theme}"]`)
    if (row && row !== active) row.focus({ preventScroll: true })
  }, [theme, picked])
  // Afterwards the logged-in profile (or none) takes over again
  useEffect(() => () => {
    const p = useSystemStore.getState().profile
    if (p) document.documentElement.dataset.theme = p
    else delete document.documentElement.dataset.theme
  }, [])

  /**
   * Switch the look with a top-down pour. The View Transitions API
   * snapshots the old screen, we swap the theme synchronously (flushSync,
   * so React's part of the change lands in the same frame), and CSS in
   * interactive.css wipes the new screen in from the top. Browsers
   * without the API, or visitors who prefer reduced motion, get an
   * instant switch.
   */
  // The look we're heading to. State lags until the transition's callback
  // runs, so this stops one hover from starting the same switch twice.
  const target = useRef<Profile>('guest')
  // Tracked on the window: mid-pour, pointer events reach the root, not this screen
  const pointer = useRef({ x: -1, y: -1 })
  useEffect(() => {
    const track = (e: PointerEvent) => { pointer.current = { x: e.clientX, y: e.clientY } }
    window.addEventListener('pointermove', track)
    return () => window.removeEventListener('pointermove', track)
  }, [])
  const preview = (next: Profile) => {
    if (next === target.current || loggingIn) return
    target.current = next
    // When a second pour starts, the browser cancels the first but still
    // runs its swap, sometimes after the second one's. So every swap
    // applies the latest target, never the user it was made for.
    const swap = () => {
      const latest = target.current
      flushSync(() => setTheme(latest))
      document.documentElement.dataset.theme = latest
    }
    // While a pour runs the browser stops hit-testing, so a pointer that
    // lands on the other user mid-pour goes unnoticed. Once it ends, show
    // whoever is under the pointer now.
    const settle = () => {
      const { x, y } = pointer.current
      const under = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-user]')?.dataset.user as Profile | undefined
      if (under && under !== target.current) preview(under)
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || !document.startViewTransition) { swap(); return }
    // Moving quickly between users cuts the previous pour short; the
    // browser reports that as a rejected promise, which is expected here
    const t = document.startViewTransition(swap)
    t.ready.catch(() => {})
    t.finished.then(settle, () => {})
  }

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    formControls.start({ opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 22, delay: 0.2 } })
  }, [])

  const enter = async (profile: Profile) => {
    setLoggingIn(true)
    playStartupChime()
    await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.3 } })
    login(profile)
  }

  const pick = (profile: Profile) => {
    if (loggingIn) return
    preview(profile)
    if (profile === 'guest') enter('guest')
    else setPicked('dean')
  }

  const back = () => {
    if (autoTypingRef.current) return
    setPicked(null)
    setPassword('')
    setError(false)
    // Return focus to the user the visitor came from
    setTimeout(() => deanRef.current?.focus(), 0)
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
        setTimeout(() => enter('dean'), 400)
      }
    }
    setTimeout(typeNext, 600)
  }

  const handleLogin = async () => {
    if (loggingIn || autoTypingRef.current) return
    if (password === PASSWORD) {
      await enter('dean')
    } else {
      playErrorPing()
      const newAttempts = attempts + 1
      setAttempts(newAttempts)
      setError(true)
      await formControls.start({ x: [-10, 10, -6, 6, -2, 2, 0], transition: { duration: 0.4 } })
      formControls.set({ x: 0 })
      if (newAttempts >= 3) setTimeout(() => startAutoType(), 800)
      else setTimeout(() => setError(false), 3500)
    }
  }

  return (
    <div
      onMouseDown={unlockAudio}
      onKeyDown={unlockAudio}
      style={{
        position: 'fixed', inset: 0,
        ...wallpaperStyle,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        fontFamily: 'var(--font-chrome)', overflow: 'hidden', userSelect: 'none',
      }}
    >
      {/* Top bar: logo and clock, like a login manager */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px',
        fontSize: 'var(--text-md)', color: 'var(--color-on-wallpaper)',
        textShadow: '0 1px 3px color-mix(in srgb, var(--color-shadow) 60%, transparent)',
      }}>
        <span style={{ fontWeight: 700 }}>{riced ? 'deanos' : 'DeanOS'}</span>
        <span>{riced ? `${now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }).toLowerCase().replace(',', '')}  ${timeStr}` : `${timeStr}, ${dateStr}`}</span>
      </div>

      <motion.div
        animate={formControls}
        initial={{ opacity: 0, y: 24 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', zIndex: 1, margin: 'auto 0',
          width: '420px', maxWidth: 'calc(100vw - 32px)', boxSizing: 'border-box',
          // A card on the wallpaper: soft and round for Guest, a framed tile on the rice
          padding: '28px 24px 20px',
          background: 'var(--color-surface)', boxShadow: 'var(--shadow-window)',
          borderRadius: 'var(--win-radius)',
          border: riced ? 'var(--win-border-width) solid var(--win-border-active)' : 'none',
        }}
      >
        {!picked ? (
          <>
            <h1 style={{ margin: '0 0 20px', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--color-text)' }}>
              Who's using DeanOS?
            </h1>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {USERS.map(u => (
                <li key={u.id}>
                  <button
                    ref={u.id === 'dean' ? deanRef : undefined}
                    type="button"
                    // Start on the user on show, so focus and highlight agree
                    autoFocus={u.id === theme}
                    // Hover also takes focus, like a menu, so the focus ring and
                    // the highlight never sit on different users
                    data-user={u.id}
                    onMouseEnter={e => { e.currentTarget.focus({ preventScroll: true }); preview(u.id) }}
                    onFocus={() => { if (ready.current) preview(u.id) }}
                    onClick={() => pick(u.id)}
                    aria-current={theme === u.id || undefined}
                    className="btn-reset hv-bg"
                    style={{
                      // The user on show (the last one hovered or tabbed to) is
                      // framed in the accent and tinted; the other steps back
                      '--bg': theme === u.id ? 'color-mix(in srgb, var(--color-blue) 12%, var(--color-surface))' : 'var(--color-surface)',
                      '--bg-hover': theme === u.id ? 'color-mix(in srgb, var(--color-blue) 16%, var(--color-surface))' : 'var(--color-raised)',
                      width: '100%', display: 'flex', alignItems: 'center', gap: '14px',
                      padding: '12px 16px', borderRadius: 'var(--radius-window)',
                      border: '1px solid var(--color-raised)',
                      boxShadow: theme === u.id ? 'inset 0 0 0 2px var(--color-blue)' : 'none',
                      opacity: theme === u.id ? 1 : 0.7,
                      transition: 'background-color var(--duration-fast), box-shadow var(--duration-fast), opacity var(--duration-fast)',
                    }}
                  >
                    <Avatar initials={u.initials} size={44} riced={riced} />
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--color-text)' }}>{u.name}</span>
                    </span>
                    <span style={{
                      color: theme === u.id ? 'var(--color-blue)' : 'var(--color-muted)', display: 'flex',
                      transform: theme === u.id ? 'translateX(3px)' : 'none',
                      transition: 'transform var(--duration-fast), color var(--duration-fast)',
                    }}><Icon name="forward" /></span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <Avatar initials="DC" size={88} riced />
            <h1 style={{ margin: '14px 0 24px', fontSize: 'var(--text-xl)', fontWeight: 500, color: 'var(--color-muted)' }}>
              <span style={{ color: 'var(--term-green)' }}>dean</span>@<span style={{ color: 'var(--term-cyan)' }}>deanos</span>
            </h1>

            <div className="field" style={{
              width: '100%', display: 'flex', alignItems: 'center',
              backgroundColor: 'var(--color-surface)',
              border: `1px solid ${error ? 'var(--color-red)' : 'var(--color-raised)'}`,
              borderRadius: 'var(--radius-control)', marginBottom: '10px',
            }}>
              <span style={{ padding: '0 10px 0 12px', color: 'var(--color-muted)', display: 'flex' }}>
                <Icon name="lock" />
              </span>
              <input
                type="password"
                placeholder="Password"
                aria-label="Password for Dean Cimatu"
                aria-describedby={attempts > 0 ? 'login-hint' : undefined}
                aria-invalid={error}
                autoFocus
                readOnly={autoTyping}
                value={password}
                onChange={e => { if (!autoTyping) setPassword(e.target.value) }}
                onKeyDown={e => {
                  if (autoTyping) return
                  setCapsLock(e.getModifierState('CapsLock'))
                  if (e.key === 'Enter') handleLogin()
                  if (e.key === 'Escape') back()
                }}
                style={{
                  flex: 1, minWidth: 0, background: 'transparent', border: 'none',
                  padding: '12px 0', color: 'var(--color-text)',
                  fontSize: 'var(--text-lg)', fontFamily: 'var(--font-ui)',
                  caretColor: 'var(--color-blue)', cursor: autoTyping ? 'default' : 'text',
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
                <Icon name="arrowRight" />
              </button>
            </div>

            {/* The hint only appears once a password has been wrong */}
            {attempts > 0 && <div id="login-hint" style={{ width: '100%', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              Hint: the password is <span style={{ color: 'var(--color-text)' }}>password</span>
            </div>}
            <div role="status" style={{ width: '100%', minHeight: '20px', marginTop: '6px', fontSize: 'var(--text-sm)' }}>
              {!autoTyping && error && <span style={{ color: 'var(--color-red)' }}>Incorrect password.</span>}
              {!autoTyping && !error && capsLock && <span style={{ color: 'var(--color-yellow)' }}>Caps Lock is on.</span>}
              {autoTyping && <span style={{ color: 'var(--color-muted)' }}>Typing the password for you…</span>}
            </div>

            <button
              type="button"
              onClick={back}
              className="btn-reset hv-fg hv-underline"
              style={{ '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', marginTop: '14px', fontSize: 'var(--text-md)', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Icon name="back" /> Choose another user
            </button>
          </>
        )}
      </motion.div>

      {/* Bottom bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '44px', zIndex: 10,
        '--color-muted': 'var(--color-on-wallpaper)',
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px', padding: '0 12px',
      }}>
        <BarBtn title="Restart" onClick={restart}><Icon name="refresh" />Restart</BarBtn>
        <BarBtn title="Shut down" danger onClick={shutdown}><Icon name="power" />Shut down</BarBtn>
      </div>
    </div>
  )
}
